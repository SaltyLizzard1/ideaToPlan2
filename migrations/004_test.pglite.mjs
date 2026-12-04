// Tests migration 004 in a disposable in-memory Postgres (PGlite). Nothing here touches Supabase.
// Run from a folder where @electric-sql/pglite is installed:  node 004_test.pglite.mjs <path to 004 .sql>
//
// Limit of this test: PGlite is one connection, so two calls never truly overlap. "Simultaneous" below means
// back to back with nothing in between. The functions take a row lock on the order (select ... for update),
// which is what serialises real concurrent calls; that lock is exercised here but not raced.
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const MIGRATION = readFileSync(process.argv[2], 'utf8');

// A stand-in for the schema as it is today. idea_submissions and plan_versions carry the columns the live
// pipeline writes (read from the live workflow's nodes), not a direct read of the database.
const TODAY = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create table public.idea_submissions (
  id uuid primary key default gen_random_uuid(),
  client_name text, email text, package text, business_idea text, assets_in_place jsonb,
  status text, plan_content text, plan_generated_at timestamptz, submitted_at timestamptz not null default now()
);
create table public.plan_versions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.idea_submissions(id) on delete restrict,
  version integer not null, pdf_path text not null,
  status text not null default 'awaiting_approval',
  review_status text, review_notes text, plan_text text, sources_cited jsonb,
  plan_sha256 text, pdf_sha256 text, origin text,
  created_at timestamptz not null default now(),
  unique (submission_id, version)
);
grant select, insert, update on public.idea_submissions, public.plan_versions to service_role;
`;

let passed = 0;
const check = async (name, run) => {
  await run();
  passed += 1;
  console.log('ok   ' + name);
};

const fresh = async () => {
  const db = new PGlite();
  await db.exec(TODAY);
  await db.exec(MIGRATION);
  return db;
};

const S = 'cs_test_1';
const one = async (db, sql, params = []) => (await db.query(sql, params)).rows[0];
const call = async (db, fn, ...args) => {
  const marks = args.map((_, i) => `$${i + 1}`).join(', ');
  const row = await one(db, `select public.${fn}(${marks}) as r`, args);
  return row.r;
};
const order = (db, id = S) => one(db, 'select * from i2p_orders where session_id = $1', [id]);
const attempts = async (db, id = S) =>
  (await db.query('select attempt_no, outcome, last_stage, error from i2p_order_attempts where session_id = $1 order by attempt_no', [id])).rows;
const facts = (id = S) => JSON.stringify({ session_id: id, email: 'pat@example.com', customer_name: 'Pat', amount_total: 5000, currency: 'usd', plan_type: 'Growth', livemode: false, checkout_created_at: '2026-12-01T00:00:00Z' });
const intake = JSON.stringify({ fullName: 'Pat', businessIdea: 'A mobile bike repair van' });
const subRow = JSON.stringify({ client_name: 'Pat', email: 'pat@example.com', package: 'Growth', business_idea: 'A mobile bike repair van', assets_in_place: { answered: false, items: [] } });
const planRow = (version = 1) => JSON.stringify({ version, pdf_path: `plans/v${version}.pdf`, status: 'awaiting_approval', review_status: 'PASS', plan_text: 'The plan', origin: 'generated' });
const expireLease = (db, id = S) => db.query("update i2p_orders set lease_expires_at = now() - interval '1 minute' where session_id = $1", [id]);
const attention = async (db) => (await db.query('select * from public.i2p_orders_needing_attention() order by kind, ref')).rows;

// An order that has been paid, submitted, and whose attempt 1 is running with a submission row.
const running = async () => {
  const db = await fresh();
  await call(db, 'i2p_record_payment', facts());
  await call(db, 'i2p_record_intake', facts(), intake);
  const start = await call(db, 'i2p_start_attempt', S, 'exec-1');
  assert.equal(start.decision, 'start');
  await call(db, 'i2p_log_submission', S, 1, subRow);
  return db;
};

// ---- The migration itself ----

await check('the migration runs and an empty system reports nothing', async () => {
  const db = await fresh();
  assert.deepEqual(await attention(db), []);
});

await check('it refuses to run, and changes nothing, when an expected column is missing', async () => {
  const db = new PGlite();
  await db.exec(TODAY.replace('status text, plan_content', 'state text, plan_content'));
  await assert.rejects(db.exec(MIGRATION), /idea_submissions\.status/);
  await db.exec('rollback');
  assert.equal((await db.query("select 1 from pg_tables where tablename = 'i2p_orders'")).rows.length, 0);
});

await check('criterion 16: the pipeline running today keeps working after the migration', async () => {
  const db = await fresh();
  await db.exec('set role service_role');
  // Exactly what the live nodes do: a direct insert with no session, then a direct plan version insert.
  const sub = await one(db, "insert into idea_submissions (client_name, email, status) values ('Old', 'old@example.com', 'pending') returning id");
  await db.query("insert into plan_versions (submission_id, version, pdf_path) values ($1, 1, 'plans/old.pdf')", [sub.id]);
  await db.query("update idea_submissions set status = 'generated' where id = $1", [sub.id]);
  await db.exec('reset role');
});

await check('the pipeline role cannot write the order tables directly, and no public role can run the functions', async () => {
  const db = await fresh();
  const r = await one(db, `select
     has_table_privilege('service_role', 'public.i2p_orders', 'select') as read_orders,
     has_table_privilege('service_role', 'public.i2p_orders', 'insert') as ins_orders,
     has_table_privilege('service_role', 'public.i2p_orders', 'update') as upd_orders,
     has_table_privilege('service_role', 'public.i2p_orders', 'delete') as del_orders,
     has_table_privilege('service_role', 'public.i2p_order_attempts', 'update') as upd_attempts,
     has_table_privilege('anon', 'public.i2p_orders', 'select') as anon_read,
     has_function_privilege('anon', 'public.i2p_start_attempt(text, text, integer)', 'execute') as anon_gate,
     has_function_privilege('service_role', 'public.i2p_start_attempt(text, text, integer)', 'execute') as svc_gate,
     has_function_privilege('service_role', 'public.i2p_write_row(regclass, jsonb, uuid)', 'execute') as svc_internal`);
  assert.deepEqual(r, { read_orders: true, ins_orders: false, upd_orders: false, del_orders: false, upd_attempts: false,
                        anon_read: false, anon_gate: false, svc_gate: true, svc_internal: false });
  await db.exec('set role service_role');
  await assert.rejects(db.exec("update i2p_orders set current_attempt = 99"), /permission denied/);
  await db.exec('reset role');
});

await check('the whole path works when called as the pipeline role', async () => {
  const db = await fresh();
  await db.exec('set role service_role');
  assert.equal(await call(db, 'i2p_record_payment', facts()), true);
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-1')).decision, 'start');
  assert.equal((await call(db, 'i2p_attempt_checkpoint', S, 1, 'research')).decision, 'continue');
  assert.equal((await call(db, 'i2p_log_submission', S, 1, subRow)).decision, 'logged');
  assert.equal((await call(db, 'i2p_save_plan_version', S, 1, planRow())).decision, 'saved');
  await db.exec('reset role');
});

// ---- Criteria 1 and 2: the order and its answers ----

await check('criterion 1: a payment makes exactly one order, however many times Stripe sends it', async () => {
  const db = await fresh();
  assert.equal(await call(db, 'i2p_record_payment', facts()), true);
  assert.equal(await call(db, 'i2p_record_payment', facts()), false);
  assert.equal((await db.query('select 1 from i2p_orders')).rows.length, 1);
  assert.equal((await order(db)).status, 'paid');
});

await check('criterion 2: the answers are stored before the pipeline is called', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_payment', facts());
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
  const o = await order(db);
  assert.equal(o.status, 'submitting');
  assert.deepEqual(o.intake, JSON.parse(intake));
  assert.equal(o.current_attempt, 0, 'no attempt exists yet');
});

await check('a form submitted before the Stripe event arrives still creates the order', async () => {
  const db = await fresh();
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
  assert.equal(await call(db, 'i2p_record_payment', facts()), false);
  assert.equal((await order(db)).status, 'submitting');
});

// ---- Criterion 3: a failed pipeline call never strands the customer ----

await check('criterion 3: after a failed pipeline call the same payment can be submitted again', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_intake', facts(), intake);
  assert.equal(await call(db, 'i2p_mark_submit_failed', S, 'n8n responded 404'), 'submit_failed');
  assert.equal((await order(db)).last_error, 'n8n responded 404');
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
});

await check('a double click during the hand-off is held, and the hold expires by itself', async () => {
  const db = await fresh();
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'in_progress');
  // The site died mid hand-off: nothing released the hold. It runs out.
  await db.query("update i2p_orders set submit_lock_until = now() - interval '1 second'");
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
});

await check('a failed pipeline call never marks an order whose pipeline did start', async () => {
  const db = await running();
  // The reply was lost and the site thinks the call failed. The order is generating and must stay so.
  assert.equal(await call(db, 'i2p_mark_submit_failed', S, 'timeout'), 'generating');
  assert.equal((await order(db)).status, 'generating');
});

await check('before the pipeline uses the gate, an accepted order cannot be submitted twice', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_intake', facts(), intake);
  assert.equal(await call(db, 'i2p_mark_submitted', S), 'submitted');
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'in_progress');
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-x')).decision, 'in_progress');
});

// ---- Criteria 4 to 8: the gate and attempts ----

await check('criterion 4: two starts for one order authorise exactly one attempt', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_intake', facts(), intake);
  const a = await call(db, 'i2p_start_attempt', S, 'exec-1');
  const b = await call(db, 'i2p_start_attempt', S, 'exec-2');
  assert.equal(a.decision, 'start');
  assert.equal(a.attempt_no, 1);
  assert.equal(b.decision, 'in_progress');
  assert.deepEqual(await attempts(db), [{ attempt_no: 1, outcome: 'running', last_stage: null, error: null }]);
  // And the table itself refuses a second running attempt, whatever code asks.
  await assert.rejects(db.exec(`insert into i2p_order_attempts (session_id, attempt_no) values ('${S}', 2)`), /i2p_order_attempts_one_running/);
});

await check('criterion 5: a retry during a live lease is in progress and starts nothing', async () => {
  const db = await running();
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'in_progress');
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-2')).decision, 'in_progress');
  assert.equal((await attempts(db)).length, 1);
});

await check('criterion 6: after a failed attempt a retry starts attempt 2 and reuses the submission row', async () => {
  const db = await running();
  const failed = await call(db, 'i2p_fail_attempt', 'exec-1', 'OpenRouter returned 502', 'Growth Plan Generator1');
  assert.equal(failed.found, true);
  assert.equal(failed.email, 'pat@example.com');
  assert.equal(failed.answers_saved, true);
  assert.equal((await order(db)).status, 'failed');

  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'accept');
  const second = await call(db, 'i2p_start_attempt', S, 'exec-2');
  assert.equal(second.decision, 'start');
  assert.equal(second.attempt_no, 2);
  const firstSub = (await order(db)).submission_id;
  assert.equal(second.submission_id, firstSub);
  const logged = await call(db, 'i2p_log_submission', S, 2, subRow);
  assert.equal(logged.id, firstSub, 'the same submission row');
  assert.equal((await db.query('select 1 from idea_submissions')).rows.length, 1);
  const a = await attempts(db);
  assert.equal(a[0].outcome, 'failed');
  assert.match(a[0].error, /502/);
  assert.equal(a[1].outcome, 'running');
});

await check('criterion 6: after an expired lease a retry abandons attempt 1 and starts attempt 2', async () => {
  const db = await running();
  await expireLease(db);
  const second = await call(db, 'i2p_start_attempt', S, 'exec-2');
  assert.equal(second.decision, 'start');
  assert.equal(second.attempt_no, 2);
  const a = await attempts(db);
  assert.equal(a[0].outcome, 'abandoned');
  assert.match(a[0].error, /lease expired/);
  assert.equal(a[1].outcome, 'running');
});

await check('criterion 7: once a plan exists a retry is already completed and starts nothing', async () => {
  const db = await running();
  await call(db, 'i2p_save_plan_version', S, 1, planRow());
  assert.equal(await call(db, 'i2p_record_intake', facts(), intake), 'already_completed');
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-2')).decision, 'already_completed');
  assert.equal((await attempts(db)).length, 1);
});

await check('criterion 7: a crash after the plan was saved, before the ending was recorded, does not generate again', async () => {
  const db = await running();
  // The plan version reached the table and the run died before its ending was written.
  const o = await order(db);
  await db.query("insert into plan_versions (submission_id, version, pdf_path) values ($1, 1, 'plans/v1.pdf')", [o.submission_id]);
  await expireLease(db);
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-2')).decision, 'already_completed');
  assert.equal((await order(db)).status, 'generated');
  assert.deepEqual((await attempts(db)).map((a) => a.outcome), ['succeeded']);
});

await check('criterion 8: every attempt ends in a recorded outcome', async () => {
  const db = await running();
  await expireLease(db);
  await call(db, 'i2p_start_attempt', S, 'exec-2');                    // 1 abandoned
  await call(db, 'i2p_attempt_checkpoint', S, 1, 'late');              // 1 came back: superseded
  await call(db, 'i2p_fail_attempt', 'exec-2', 'boom', 'Generate PDF'); // 2 failed
  await call(db, 'i2p_start_attempt', S, 'exec-3');
  await call(db, 'i2p_save_plan_version', S, 3, planRow());             // 3 succeeded
  assert.deepEqual((await attempts(db)).map((a) => a.outcome), ['superseded', 'failed', 'succeeded']);
  assert.equal((await db.query("select 1 from i2p_order_attempts where outcome = 'running'")).rows.length, 0);
});

// ---- Criteria 9 to 12: fencing ----

// Attempt 1 goes quiet, its lease expires, attempt 2 takes ownership, then attempt 1 resumes.
const takenOver = async () => {
  const db = await running();
  await expireLease(db);
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-2')).attempt_no, 2);
  return db;
};

await check('criterion 9: a superseded attempt cannot renew its lease', async () => {
  const db = await takenOver();
  const before = (await order(db)).lease_expires_at;
  assert.equal((await call(db, 'i2p_attempt_checkpoint', S, 1, 'resumed')).decision, 'superseded');
  const o = await order(db);
  assert.equal(o.current_attempt, 2);
  assert.equal(String(o.lease_expires_at), String(before), 'the lease belongs to attempt 2 and was not touched');
  assert.equal((await attempts(db))[0].outcome, 'superseded');
  // The owner still renews normally.
  assert.equal((await call(db, 'i2p_attempt_checkpoint', S, 2, 'research')).decision, 'continue');
});

await check('criterion 10: a superseded attempt cannot change the order or its submission', async () => {
  const db = await takenOver();
  await db.query("update idea_submissions set business_idea = 'as attempt 2 left it'");
  const stale = await call(db, 'i2p_log_submission', S, 1, JSON.stringify({ business_idea: 'overwritten by attempt 1' }));
  assert.equal(stale.decision, 'superseded');
  assert.equal((await one(db, 'select business_idea from idea_submissions')).business_idea, 'as attempt 2 left it');
  const o = await order(db);
  assert.equal(o.status, 'generating');
  assert.equal(o.current_attempt, 2);
});

await check('criterion 10: a superseded attempt cannot save a plan version, through the function or around it', async () => {
  const db = await takenOver();
  assert.equal((await call(db, 'i2p_save_plan_version', S, 1, planRow())).decision, 'superseded');
  assert.equal((await db.query('select 1 from plan_versions')).rows.length, 0);
  // Around the function: a direct insert naming the order and the stale attempt is refused by the trigger.
  const o = await order(db);
  await db.exec('set role service_role');
  await assert.rejects(
    db.query("insert into plan_versions (submission_id, version, pdf_path, order_session_id, attempt_no) values ($1, 1, 'plans/stale.pdf', $2, 1)", [o.submission_id, S]),
    /attempt 1 does not own order/);
  await db.exec('reset role');
  assert.equal((await order(db)).status, 'generating', 'attempt 2 is untouched');
});

await check('criterion 11: an order never has two plan versions from the pipeline', async () => {
  const db = await takenOver();
  assert.equal((await call(db, 'i2p_save_plan_version', S, 2, planRow(1))).decision, 'saved');
  // Attempt 1 wakes up after attempt 2 finished.
  assert.equal((await call(db, 'i2p_save_plan_version', S, 1, planRow(2))).decision, 'superseded');
  // Attempt 2 is replayed by n8n after it already saved.
  assert.equal((await call(db, 'i2p_save_plan_version', S, 2, planRow(3))).decision, 'superseded');
  const versions = (await db.query('select order_session_id, attempt_no from plan_versions')).rows;
  assert.deepEqual(versions, [{ order_session_id: S, attempt_no: 2 }]);
  assert.equal((await order(db)).status, 'generated');
});

await check('criterion 12: an order is claimed for delivery once', async () => {
  const db = await running();
  const saved = await call(db, 'i2p_save_plan_version', S, 1, planRow());
  const sub = (await order(db)).submission_id;
  // A second, hand-corrected version of the same order.
  const v2 = await one(db, "insert into plan_versions (submission_id, version, pdf_path) values ($1, 2, 'plans/v2.pdf') returning id", [sub]);

  assert.equal((await call(db, 'i2p_claim_delivery', sub, saved.id)).decision, 'deliver');
  assert.equal((await call(db, 'i2p_claim_delivery', sub, saved.id)).decision, 'deliver', 'the same version again is the same delivery');
  const other = await call(db, 'i2p_claim_delivery', sub, v2.id);
  assert.equal(other.decision, 'already_delivered');
  assert.equal(other.delivered_version_id, saved.id);
  assert.equal((await order(db)).delivery_version_id, saved.id);
});

await check('a submission from before this system has no order, and its delivery is not blocked', async () => {
  const db = await fresh();
  const sub = await one(db, "insert into idea_submissions (email, status) values ('old@example.com', 'generated') returning id");
  const v = await one(db, "insert into plan_versions (submission_id, version, pdf_path) values ($1, 1, 'plans/old.pdf') returning id", [sub.id]);
  assert.equal((await call(db, 'i2p_claim_delivery', sub.id, v.id)).decision, 'no_order');
});

// ---- The pipeline's writes ----

await check('the pipeline sends the fields it sends today; an unknown field is refused, not dropped', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_intake', facts(), intake);
  await call(db, 'i2p_start_attempt', S, 'exec-1');
  const logged = await call(db, 'i2p_log_submission', S, 1, subRow);
  assert.equal(logged.decision, 'logged');
  assert.equal(logged.status, 'pending');
  assert.equal(logged.stripe_session_id, S);
  assert.deepEqual(logged.assets_in_place, { answered: false, items: [] });
  await assert.rejects(call(db, 'i2p_log_submission', S, 1, JSON.stringify({ no_such_column: 1 })), /Unknown column\(s\).*no_such_column/);
});

await check('one payment cannot be attached to two submission rows', async () => {
  const db = await running();
  await assert.rejects(db.exec(`insert into idea_submissions (email, stripe_session_id) values ('x@example.com', '${S}')`), /idea_submissions_one_per_payment/);
});

await check('a failure report for an unknown execution changes nothing', async () => {
  const db = await running();
  assert.deepEqual(await call(db, 'i2p_fail_attempt', 'exec-unknown', 'boom', 'X'), { found: false });
  assert.deepEqual(await call(db, 'i2p_fail_attempt', '', 'boom', 'X'), { found: false });
  assert.equal((await order(db)).status, 'generating');
});

await check('a late failure report from a superseded run does not fail the order', async () => {
  const db = await takenOver();
  // Attempt 1 is already abandoned, so there is no running attempt with its execution ID.
  assert.deepEqual(await call(db, 'i2p_fail_attempt', 'exec-1', 'boom', 'X'), { found: false });
  assert.equal((await order(db)).status, 'generating');
  assert.equal((await order(db)).current_attempt, 2);
});

// ---- Criterion 14: the watchdog ----

await check('criterion 14: a paid order with no form is reported once, after two hours', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_payment', facts('cs_old'));
  await call(db, 'i2p_record_payment', facts('cs_new'));
  await db.query("update i2p_orders set recorded_at = now() - interval '3 hours' where session_id = 'cs_old'");
  const rows = await attention(db);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, 'paid_not_submitted');
  assert.equal(rows[0].ref, 'cs_old');
  assert.equal(rows[0].email, 'pat@example.com');
  assert.deepEqual(await attention(db), []);
});

await check('criterion 14: a failed hand-off is reported after 30 minutes, with its error', async () => {
  const db = await fresh();
  await call(db, 'i2p_record_intake', facts(), intake);
  await call(db, 'i2p_mark_submit_failed', S, 'n8n responded 404');
  assert.deepEqual(await attention(db), [], 'not yet: the customer may still retry');
  await db.query("update i2p_orders set updated_at = now() - interval '45 minutes'");
  const rows = await attention(db);
  assert.equal(rows[0].kind, 'submit_failed');
  assert.match(rows[0].detail, /n8n responded 404/);
  assert.match(rows[0].detail, /Answers saved: yes/);
});

await check('criterion 14: an abandoned run is swept and reported without anyone retrying', async () => {
  const db = await running();
  await expireLease(db);
  const rows = await attention(db);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].kind, 'attempt_failed');
  assert.match(rows[0].detail, /Attempt 1 stopped responding/);
  assert.equal((await order(db)).status, 'failed');
  assert.deepEqual((await attempts(db)).map((a) => a.outcome), ['abandoned']);
  assert.deepEqual(await attention(db), []);
  // The order is now free for a recovery attempt.
  assert.equal((await call(db, 'i2p_start_attempt', S, 'exec-2')).decision, 'start');
});

await check('criterion 14: a second failure of the same order is reported again', async () => {
  const db = await running();
  await call(db, 'i2p_fail_attempt', 'exec-1', 'first failure', 'A');
  assert.equal((await attention(db)).length, 1);
  await call(db, 'i2p_start_attempt', S, 'exec-2');
  await call(db, 'i2p_fail_attempt', 'exec-2', 'second failure', 'B');
  const rows = await attention(db);
  assert.equal(rows.length, 1);
  assert.match(rows[0].detail, /Attempt 2 failed at B: second failure/);
});

await check('a healthy run and a finished order are never reported', async () => {
  const db = await running();
  assert.deepEqual(await attention(db), []);
  await call(db, 'i2p_save_plan_version', S, 1, planRow());
  await db.query("update i2p_orders set recorded_at = now() - interval '9 days', updated_at = now() - interval '9 days'");
  assert.deepEqual(await attention(db), []);
});

await check('when the report email cannot be sent, the orders are reported again next time', async () => {
  const db = await running();
  await call(db, 'i2p_fail_attempt', 'exec-1', 'boom', 'A');
  assert.equal((await attention(db)).length, 1);
  assert.equal(await call(db, 'i2p_unmark_alerted', [S]), 1);
  assert.equal((await attention(db)).length, 1);
});

console.log(`\n${passed} checks passed`);
