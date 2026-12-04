-- Migration 004: one order per payment, recorded processing attempts, a lease, and fencing
--
-- PREPARED, NOT RUN. Run by Liz in the Supabase SQL editor against project
-- yglmlnfsyzsvozxirlpo, as one script.
--
-- Why: before this, a payment existed only in Stripe until the intake form was
-- submitted, intake answers were lost if the pipeline call failed, a failed call
-- burned the payment, and nothing reported an order that stalled.
--
-- The model
--   One Stripe payment  ->  one row in i2p_orders, keyed by the checkout session.
--   One order           ->  any number of rows in i2p_order_attempts, one per
--                           pipeline run, each ending in a recorded outcome.
--   i2p_orders.current_attempt is the fencing token. It only goes up. A pipeline
--   run carries the number it was given, and every write it makes is refused
--   unless that number is still the order's current one.
--   i2p_orders.lease_expires_at is the lease. A running attempt renews it at each
--   stage. An attempt that stops renewing is taken over, by the next start or by
--   the watchdog, without anyone having to notice the crash when it happens.
--   Every time comparison uses the database clock.
--
-- Who may write
--   Nobody writes these two tables directly. service_role can read them and can
--   run the functions below. The functions are the only writers, so the rules
--   are enforced by the database and not by convention.
--
-- i2p_orders.status
--   paid           Stripe says the checkout was paid. No intake accepted yet.
--   submitting     The site is handing the intake to the pipeline right now.
--   submitted      The pipeline accepted the intake and gave no gate answer.
--                  Written only while the pipeline has not yet been changed to
--                  use the gate.
--   submit_failed  The site's call to the pipeline failed. The answers are in
--                  intake and a retry is accepted.
--   generating     An attempt is authorised and holds the lease.
--   generated      A plan version was saved. Terminal for the pipeline.
--   failed         The last attempt failed or was abandoned. A new attempt may
--                  start.
--
-- Order of go-live. Each step is safe to stop after.
--   1. Run this script. Additive: the pipeline and site running in production
--      today keep working, because nothing they use is changed.
--   2. Deploy the site code (branch payment-recovery).
--   3. Add the Stripe webhook and set STRIPE_WEBHOOK_SECRET in Vercel.
--   4. Change the pipeline to use the gate, on an inactive copy first, then live.
--   5. Activate the watchdog workflow.

begin;

-- Stop here, loudly, if the tables are not what this script expects.
do $$
declare
  v_missing text;
begin
  select string_agg(need.t || '.' || need.c, ', ') into v_missing
    from (values ('idea_submissions', 'id'), ('idea_submissions', 'status'), ('idea_submissions', 'email'),
                 ('plan_versions', 'id'), ('plan_versions', 'submission_id')) as need(t, c)
   where not exists (select 1 from information_schema.columns k
                      where k.table_schema = 'public' and k.table_name = need.t and k.column_name = need.c);
  if v_missing is not null then
    raise exception 'Migration 004 stopped: expected column(s) not found: %. Nothing was changed.', v_missing;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 1. Tables
-- ---------------------------------------------------------------------------
create table public.i2p_orders (
  session_id            text primary key,
  status                text not null default 'paid'
                        check (status in ('paid', 'submitting', 'submitted', 'submit_failed',
                                          'generating', 'generated', 'failed')),
  email                 text,
  customer_name         text,
  amount_total          integer,
  currency              text,
  plan_type             text,
  livemode              boolean,
  checkout_created_at   timestamptz,
  intake                jsonb,
  intake_saved_at       timestamptz,
  submit_lock_until     timestamptz,
  current_attempt       integer not null default 0 check (current_attempt >= 0),
  lease_expires_at      timestamptz,
  submission_id         uuid references public.idea_submissions (id) on delete restrict,
  delivery_version_id   uuid references public.plan_versions (id) on delete restrict,
  delivery_claimed_at   timestamptz,
  last_error            text,
  alerted_key           text,
  alerted_at            timestamptz,
  recorded_at           timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create unique index i2p_orders_one_per_submission on public.i2p_orders (submission_id) where submission_id is not null;
create index i2p_orders_status_idx on public.i2p_orders (status, updated_at);

create table public.i2p_order_attempts (
  session_id          text not null references public.i2p_orders (session_id) on delete restrict,
  attempt_no          integer not null check (attempt_no >= 1),
  outcome             text not null default 'running'
                      check (outcome in ('running', 'succeeded', 'failed', 'abandoned', 'superseded')),
  execution_id        text,
  started_at          timestamptz not null default now(),
  last_checkpoint_at  timestamptz,
  last_stage          text,
  finished_at         timestamptz,
  failed_node         text,
  error               text,
  primary key (session_id, attempt_no)
);

-- At most one attempt per order is running, whatever else goes wrong.
create unique index i2p_order_attempts_one_running on public.i2p_order_attempts (session_id) where outcome = 'running';
create index i2p_order_attempts_execution_idx on public.i2p_order_attempts (execution_id);

alter table public.i2p_orders enable row level security;
alter table public.i2p_order_attempts enable row level security;
revoke all on public.i2p_orders, public.i2p_order_attempts from public, anon, authenticated, service_role;
grant select on public.i2p_orders, public.i2p_order_attempts to service_role;

-- The link from a submission and a plan version back to the payment.
alter table public.idea_submissions add column if not exists stripe_session_id text;
create unique index if not exists idea_submissions_one_per_payment
  on public.idea_submissions (stripe_session_id)
  where stripe_session_id is not null and stripe_session_id <> '';

alter table public.plan_versions
  add column if not exists order_session_id text,
  add column if not exists attempt_no integer;

-- ---------------------------------------------------------------------------
-- 2. Internal helpers. Not callable by any API role.
-- ---------------------------------------------------------------------------

-- Inserts or updates one row from a JSON object whose keys are column names,
-- so the pipeline keeps sending the same fields it sends today and no second
-- copy of that field list lives in SQL. An unknown key is an error, never
-- silently dropped. p_id null inserts; otherwise that row is updated.
create function public.i2p_write_row(p_table regclass, p_row jsonb, p_id uuid default null)
returns uuid language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_unknown text;
  v_cols text;
  v_id uuid;
begin
  select string_agg(k, ', ') into v_unknown
    from jsonb_object_keys(p_row) as k
   where not exists (select 1 from pg_attribute a
                      where a.attrelid = p_table and a.attname = k and a.attnum > 0 and not a.attisdropped);
  if v_unknown is not null then
    raise exception 'Unknown column(s) for %: %. Nothing was written.', p_table, v_unknown;
  end if;

  select string_agg(quote_ident(k), ', ') into v_cols from jsonb_object_keys(p_row) as k where k <> 'id';
  if v_cols is null then
    raise exception 'No columns to write for %.', p_table;
  end if;

  if p_id is null then
    execute format('insert into %s (%s) select %s from jsonb_populate_record(null::%s, $1) returning id',
                   p_table, v_cols, v_cols, p_table) using p_row into v_id;
  else
    execute format('update %s set (%s) = (select %s from jsonb_populate_record(null::%s, $1)) where id = $2 returning id',
                   p_table, v_cols, v_cols, p_table) using p_row, p_id into v_id;
    if v_id is null then
      raise exception 'Row % of % does not exist.', p_id, p_table;
    end if;
  end if;
  return v_id;
end $$;

-- Creates the order if it is not there yet, from the payment facts.
create function public.i2p_ensure_order(p_order jsonb)
returns boolean language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_rows integer;
begin
  if coalesce(p_order ->> 'session_id', '') = '' then
    raise exception 'An order needs a Stripe session ID.';
  end if;
  insert into i2p_orders (session_id, email, customer_name, amount_total, currency, plan_type, livemode, checkout_created_at)
  select r.session_id, r.email, r.customer_name, r.amount_total, r.currency, r.plan_type, r.livemode, r.checkout_created_at
    from jsonb_to_record(p_order) as r(session_id text, email text, customer_name text, amount_total integer,
                                       currency text, plan_type text, livemode boolean, checkout_created_at timestamptz)
  on conflict (session_id) do nothing;
  get diagnostics v_rows = row_count;
  return v_rows = 1;
end $$;

-- Ends an attempt that is no longer the owner. Never touches the order.
create function public.i2p_note_superseded(p_session_id text, p_attempt_no integer)
returns void language sql security definer set search_path = public, pg_temp as $$
  update i2p_order_attempts
     set outcome = 'superseded', finished_at = coalesce(finished_at, now()),
         error = coalesce(error, 'This attempt came back after another attempt took ownership. It was stopped.')
   where session_id = p_session_id and attempt_no = p_attempt_no and outcome in ('running', 'abandoned');
$$;

-- ---------------------------------------------------------------------------
-- 3. Called by the site
-- ---------------------------------------------------------------------------

-- The Stripe webhook. True when this is the first time the payment is seen.
create function public.i2p_record_payment(p_order jsonb)
returns boolean language sql security definer set search_path = public, pg_temp as $$
  select i2p_ensure_order(p_order);
$$;

-- The intake form. Saves the answers and takes a short lock for the hand-off
-- to the pipeline, or says why this submission should not go ahead.
--   accept             saved; the site may call the pipeline
--   in_progress        a submission or an attempt is already under way
--   already_completed  a plan already exists for this payment
create function public.i2p_record_intake(p_order jsonb, p_intake jsonb, p_lock_seconds integer default 240)
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare
  o i2p_orders%rowtype;
begin
  perform i2p_ensure_order(p_order);
  select * into o from i2p_orders where session_id = p_order ->> 'session_id' for update;

  if o.status = 'generated' then return 'already_completed'; end if;
  if o.status = 'submitted' then return 'in_progress'; end if;
  if o.status = 'generating' and o.lease_expires_at > now() then return 'in_progress'; end if;
  if o.status = 'submitting' and o.submit_lock_until > now() then return 'in_progress'; end if;

  update i2p_orders
     set intake = p_intake,
         intake_saved_at = now(),
         email = coalesce(email, p_order ->> 'email'),
         customer_name = coalesce(customer_name, p_order ->> 'customer_name'),
         -- An attempt whose lease ran out stays as it is: the pipeline gate takes it over and records why.
         status = case when o.status = 'generating' then 'generating' else 'submitting' end,
         submit_lock_until = now() + make_interval(secs => p_lock_seconds),
         updated_at = now()
   where session_id = o.session_id;
  return 'accept';
end $$;

-- The site's call to the pipeline failed. Only an order still in the hand-off
-- is changed, so a pipeline that did start is never marked as failed here.
create function public.i2p_mark_submit_failed(p_session_id text, p_error text)
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_status text;
begin
  update i2p_orders
     set status = 'submit_failed', last_error = left(coalesce(p_error, 'no error recorded'), 1000),
         submit_lock_until = null, updated_at = now()
   where session_id = p_session_id and status = 'submitting';
  select status into v_status from i2p_orders where session_id = p_session_id;
  return coalesce(v_status, 'no_order');
end $$;

-- The pipeline accepted the intake and gave no gate answer (the pipeline has
-- not been changed yet). Keeps the payment from being submitted twice.
create function public.i2p_mark_submitted(p_session_id text)
returns text language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_status text;
begin
  update i2p_orders
     set status = 'submitted', last_error = null, submit_lock_until = null, updated_at = now()
   where session_id = p_session_id and status = 'submitting';
  select status into v_status from i2p_orders where session_id = p_session_id;
  return coalesce(v_status, 'no_order');
end $$;

-- ---------------------------------------------------------------------------
-- 4. Called by the pipeline
-- ---------------------------------------------------------------------------

-- The gate. The pipeline's first step. Decides, under a lock on the order,
-- whether this run may proceed, and answers with a plain value:
--   start              this run is attempt N and holds the lease
--   in_progress        another attempt holds a live lease; stop
--   already_completed  a plan exists for this payment; stop
create function public.i2p_start_attempt(p_session_id text, p_execution_id text default null, p_lease_minutes integer default 20)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  o i2p_orders%rowtype;
  v_has_plan boolean;
begin
  if coalesce(p_session_id, '') = '' then
    raise exception 'The gate needs a Stripe session ID. No attempt was started.';
  end if;
  perform i2p_ensure_order(jsonb_build_object('session_id', p_session_id));
  select * into o from i2p_orders where session_id = p_session_id for update;

  v_has_plan := o.submission_id is not null
                and exists (select 1 from plan_versions v where v.submission_id = o.submission_id);

  if o.status = 'generated' or v_has_plan then
    -- A plan exists. If the run that made it never recorded its ending, record it now.
    update i2p_order_attempts set outcome = 'succeeded', finished_at = coalesce(finished_at, now())
     where session_id = o.session_id and attempt_no = o.current_attempt and outcome = 'running';
    update i2p_orders set status = 'generated', lease_expires_at = null, updated_at = now()
     where session_id = o.session_id and status <> 'generated';
    return jsonb_build_object('decision', 'already_completed', 'attempt_no', o.current_attempt, 'submission_id', o.submission_id);
  end if;

  if o.status = 'generating' and o.lease_expires_at > now() then
    return jsonb_build_object('decision', 'in_progress', 'attempt_no', o.current_attempt, 'submission_id', o.submission_id);
  end if;
  if o.status = 'submitted' then
    return jsonb_build_object('decision', 'in_progress', 'attempt_no', o.current_attempt, 'submission_id', o.submission_id);
  end if;

  -- Take over from an attempt that stopped renewing its lease.
  update i2p_order_attempts
     set outcome = 'abandoned', finished_at = now(),
         error = 'Stopped responding: its lease expired and attempt ' || (o.current_attempt + 1) || ' took over.'
   where session_id = o.session_id and outcome = 'running';

  insert into i2p_order_attempts (session_id, attempt_no, execution_id)
  values (o.session_id, o.current_attempt + 1, p_execution_id);

  update i2p_orders
     set current_attempt = o.current_attempt + 1,
         status = 'generating',
         lease_expires_at = now() + make_interval(mins => p_lease_minutes),
         submit_lock_until = null,
         last_error = null,
         updated_at = now()
   where session_id = o.session_id;

  return jsonb_build_object('decision', 'start', 'attempt_no', o.current_attempt + 1, 'submission_id', o.submission_id,
                            'lease_expires_at', now() + make_interval(mins => p_lease_minutes));
end $$;

-- A checkpoint: heartbeat and fence in one call. Renews the lease only for the
-- attempt that still owns the order. Called before every visible action.
--   continue    this attempt still owns the order; its lease is renewed
--   superseded  another attempt took ownership; stop now, change nothing
create function public.i2p_attempt_checkpoint(p_session_id text, p_attempt_no integer, p_stage text default null, p_lease_minutes integer default 20)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_rows integer;
begin
  update i2p_orders
     set lease_expires_at = now() + make_interval(mins => p_lease_minutes), updated_at = now()
   where session_id = p_session_id and current_attempt = p_attempt_no and status = 'generating';
  get diagnostics v_rows = row_count;

  if v_rows = 0 then
    perform i2p_note_superseded(p_session_id, p_attempt_no);
    return jsonb_build_object('decision', 'superseded');
  end if;

  update i2p_order_attempts set last_checkpoint_at = now(), last_stage = coalesce(p_stage, last_stage)
   where session_id = p_session_id and attempt_no = p_attempt_no;
  return jsonb_build_object('decision', 'continue');
end $$;

-- Replaces the pipeline's direct insert into idea_submissions. One submission
-- row per order: the first attempt creates it, a later attempt reuses it.
-- Answers with the row plus decision: logged, or superseded with nothing written.
create function public.i2p_log_submission(p_session_id text, p_attempt_no integer, p_row jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  o i2p_orders%rowtype;
  v_id uuid;
  v_row jsonb := (p_row - 'id') || jsonb_build_object('status', 'pending', 'stripe_session_id', p_session_id);
begin
  select * into o from i2p_orders where session_id = p_session_id for update;
  if not found or o.current_attempt <> p_attempt_no or o.status <> 'generating' then
    perform i2p_note_superseded(p_session_id, p_attempt_no);
    return jsonb_build_object('decision', 'superseded');
  end if;

  v_id := i2p_write_row('public.idea_submissions', v_row, o.submission_id);
  update i2p_orders set submission_id = v_id, updated_at = now() where session_id = p_session_id;
  update i2p_order_attempts set last_checkpoint_at = now(), last_stage = 'submission logged'
   where session_id = p_session_id and attempt_no = p_attempt_no;

  return (select to_jsonb(s) from idea_submissions s where s.id = v_id) || jsonb_build_object('decision', 'logged');
end $$;

-- Replaces the pipeline's direct insert into plan_versions. The ownership
-- check and the insert are one transaction, so a stale attempt cannot get
-- between them. Saving the version ends the attempt as succeeded.
-- Answers with the row plus decision: saved, or superseded with nothing written.
create function public.i2p_save_plan_version(p_session_id text, p_attempt_no integer, p_row jsonb)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  o i2p_orders%rowtype;
  v_id uuid;
begin
  select * into o from i2p_orders where session_id = p_session_id for update;
  if not found or o.current_attempt <> p_attempt_no or o.status <> 'generating' then
    perform i2p_note_superseded(p_session_id, p_attempt_no);
    return jsonb_build_object('decision', 'superseded');
  end if;
  if o.submission_id is null then
    raise exception 'Order % has no submission row. No plan version was written.', p_session_id;
  end if;

  v_id := i2p_write_row('public.plan_versions',
                        (p_row - 'id') || jsonb_build_object('submission_id', o.submission_id,
                                                              'order_session_id', p_session_id,
                                                              'attempt_no', p_attempt_no));

  update i2p_order_attempts
     set outcome = 'succeeded', finished_at = now(), last_checkpoint_at = now(), last_stage = 'plan version saved'
   where session_id = p_session_id and attempt_no = p_attempt_no;
  update i2p_orders set status = 'generated', lease_expires_at = null, last_error = null, updated_at = now()
   where session_id = p_session_id;

  return (select to_jsonb(v) from plan_versions v where v.id = v_id) || jsonb_build_object('decision', 'saved');
end $$;

-- A plan version that names an order is refused unless it comes from the
-- attempt that owns that order, even if it is inserted without the function.
-- Versions that name no order (every row from before this migration, and the
-- reviewed versions saved by hand) are not affected.
create function public.plan_versions_attempt_fence() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if new.order_session_id is not null and not exists (
       select 1 from i2p_orders o
        where o.session_id = new.order_session_id and o.current_attempt = new.attempt_no and o.status = 'generating'
     ) then
    raise exception 'Plan version refused: attempt % does not own order %.', new.attempt_no, new.order_session_id;
  end if;
  return new;
end $$;

create trigger plan_versions_attempt_fence
  before insert on public.plan_versions
  for each row execute function public.plan_versions_attempt_fence();

-- ---------------------------------------------------------------------------
-- 5. Called by the alert workflow and the approval workflow
-- ---------------------------------------------------------------------------

-- Records a failed run, found by its n8n execution ID. Answers with who the
-- customer is, so the alert can name them.
create function public.i2p_fail_attempt(p_execution_id text, p_error text default null, p_failed_node text default null)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  a i2p_order_attempts%rowtype;
  o i2p_orders%rowtype;
begin
  select * into a from i2p_order_attempts
   where execution_id = p_execution_id and outcome = 'running' and coalesce(p_execution_id, '') <> ''
   order by started_at desc limit 1;
  if not found then
    return jsonb_build_object('found', false);
  end if;
  select * into o from i2p_orders where session_id = a.session_id for update;

  update i2p_order_attempts
     set outcome = 'failed', finished_at = now(), failed_node = p_failed_node,
         error = left(coalesce(p_error, 'no error recorded'), 1000)
   where session_id = a.session_id and attempt_no = a.attempt_no and outcome = 'running';

  update i2p_orders
     set status = 'failed', lease_expires_at = null,
         last_error = left('Attempt ' || a.attempt_no || ' failed at ' || coalesce(p_failed_node, 'an unreported node')
                           || ': ' || coalesce(p_error, 'no error recorded'), 1000),
         updated_at = now()
   where session_id = a.session_id and current_attempt = a.attempt_no and status = 'generating';

  return jsonb_build_object('found', true, 'session_id', a.session_id, 'attempt_no', a.attempt_no,
                            'email', o.email, 'plan_type', o.plan_type, 'answers_saved', o.intake is not null);
end $$;

-- One delivery per order. The approval workflow asks before it sends.
--   deliver            this version is the order's delivery (asking again for
--                      the same version gives the same answer)
--   already_delivered  a different version was already claimed for delivery
--   no_order           the submission has no order: it predates this system
create function public.i2p_claim_delivery(p_submission_id uuid, p_version_id uuid)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  o i2p_orders%rowtype;
begin
  select * into o from i2p_orders where submission_id = p_submission_id for update;
  if not found then
    return jsonb_build_object('decision', 'no_order');
  end if;
  if o.delivery_version_id is null then
    update i2p_orders set delivery_version_id = p_version_id, delivery_claimed_at = now(), updated_at = now()
     where session_id = o.session_id;
    return jsonb_build_object('decision', 'deliver', 'session_id', o.session_id);
  end if;
  if o.delivery_version_id = p_version_id then
    return jsonb_build_object('decision', 'deliver', 'session_id', o.session_id);
  end if;
  return jsonb_build_object('decision', 'already_delivered', 'session_id', o.session_id,
                            'delivered_version_id', o.delivery_version_id);
end $$;

-- ---------------------------------------------------------------------------
-- 6. The watchdog
-- ---------------------------------------------------------------------------

-- Ends any attempt whose lease ran out, then returns each order that needs the
-- owner, once per state, and marks it reported. It starts nothing and contacts
-- no customer.
--   paid_not_submitted  paid, and no intake accepted after p_unsubmitted_minutes
--   submit_failed       the site's hand-off failed or stopped, and no retry has
--                       succeeded after p_failed_minutes
--   attempt_failed      the last attempt failed or was abandoned
create function public.i2p_orders_needing_attention(p_unsubmitted_minutes integer default 120, p_failed_minutes integer default 30)
returns table (kind text, ref text, email text, plan text, since timestamptz, detail text)
language plpgsql security definer set search_path = public, pg_temp as $$
begin
  -- Sweep: an attempt that stopped renewing is abandoned, whether or not anyone retries.
  update i2p_order_attempts a
     set outcome = 'abandoned', finished_at = now(), error = 'Stopped responding: its lease expired.'
    from i2p_orders o
   where o.session_id = a.session_id and a.attempt_no = o.current_attempt and a.outcome = 'running'
     and o.status = 'generating' and o.lease_expires_at < now();

  update i2p_orders o
     set status = 'failed', lease_expires_at = null,
         last_error = 'Attempt ' || o.current_attempt || ' stopped responding: its lease expired.',
         updated_at = now()
   where o.status = 'generating' and o.lease_expires_at < now();

  return query
  with due as (
    select o.session_id from i2p_orders o
     where o.alerted_key is distinct from (o.status || ':' || o.current_attempt)
       and (   (o.status = 'paid'          and o.recorded_at < now() - make_interval(mins => p_unsubmitted_minutes))
            or (o.status = 'submit_failed' and o.updated_at  < now() - make_interval(mins => p_failed_minutes))
            or (o.status = 'submitting'    and o.submit_lock_until < now() - make_interval(mins => p_failed_minutes))
            or  o.status = 'failed')
     for update skip locked
  ), marked as (
    update i2p_orders o
       set alerted_key = o.status || ':' || o.current_attempt, alerted_at = now()
      from due d where o.session_id = d.session_id
    returning o.session_id, o.status, o.email, o.plan_type, o.recorded_at, o.updated_at, o.last_error,
              o.current_attempt, (o.intake is not null) as has_intake
  )
  select case m.status when 'paid' then 'paid_not_submitted' when 'failed' then 'attempt_failed' else 'submit_failed' end,
         m.session_id,
         m.email,
         m.plan_type,
         case m.status when 'paid' then m.recorded_at else m.updated_at end,
         case m.status
           when 'paid' then 'Paid, and no intake form has been submitted.'
           when 'failed' then coalesce(m.last_error, 'Attempt ' || m.current_attempt || ' failed.') || ' Answers saved: '
                || case when m.has_intake then 'yes' else 'no' end || '.'
           when 'submitting' then 'The site stopped part way through handing the order to the pipeline. Answers saved: '
                || case when m.has_intake then 'yes' else 'no' end || '.'
           else 'The pipeline call failed: ' || coalesce(m.last_error, 'no error recorded') || '. Answers saved: '
                || case when m.has_intake then 'yes' else 'no' end || '.'
         end
    from marked m;
end $$;

-- Undoes the reported mark when the report email could not be sent, so the
-- next run reports the same orders again.
create function public.i2p_unmark_alerted(p_session_ids text[])
returns integer language plpgsql security definer set search_path = public, pg_temp as $$
declare
  v_rows integer;
begin
  update i2p_orders set alerted_key = null, alerted_at = null where session_id = any (p_session_ids);
  get diagnostics v_rows = row_count;
  return v_rows;
end $$;

-- ---------------------------------------------------------------------------
-- 7. Who may run what
-- ---------------------------------------------------------------------------
revoke all on function
  public.i2p_write_row(regclass, jsonb, uuid),
  public.i2p_ensure_order(jsonb),
  public.i2p_note_superseded(text, integer),
  public.plan_versions_attempt_fence(),
  public.i2p_record_payment(jsonb),
  public.i2p_record_intake(jsonb, jsonb, integer),
  public.i2p_mark_submit_failed(text, text),
  public.i2p_mark_submitted(text),
  public.i2p_start_attempt(text, text, integer),
  public.i2p_attempt_checkpoint(text, integer, text, integer),
  public.i2p_log_submission(text, integer, jsonb),
  public.i2p_save_plan_version(text, integer, jsonb),
  public.i2p_fail_attempt(text, text, text),
  public.i2p_claim_delivery(uuid, uuid),
  public.i2p_orders_needing_attention(integer, integer),
  public.i2p_unmark_alerted(text[])
from public, anon, authenticated, service_role;

grant execute on function
  public.i2p_record_payment(jsonb),
  public.i2p_record_intake(jsonb, jsonb, integer),
  public.i2p_mark_submit_failed(text, text),
  public.i2p_mark_submitted(text),
  public.i2p_start_attempt(text, text, integer),
  public.i2p_attempt_checkpoint(text, integer, text, integer),
  public.i2p_log_submission(text, integer, jsonb),
  public.i2p_save_plan_version(text, integer, jsonb),
  public.i2p_fail_attempt(text, text, text),
  public.i2p_claim_delivery(uuid, uuid),
  public.i2p_orders_needing_attention(integer, integer),
  public.i2p_unmark_alerted(text[])
to service_role;

commit;

-- Check after running (read-only):
--   select tablename, rowsecurity from pg_tables where schemaname = 'public' and tablename like 'i2p_order%';
--   select proname from pg_proc where pronamespace = 'public'::regnamespace and proname like 'i2p_%' order by 1;
--   select privilege_type, table_name from information_schema.role_table_grants where grantee = 'service_role' and table_name like 'i2p_order%';
--   select * from public.i2p_orders_needing_attention();   -- expect no rows on an empty table
