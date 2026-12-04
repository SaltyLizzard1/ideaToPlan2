// Paid orders: one order per Stripe payment, the intake answers kept, and a customer who paid never stranded.
//
// Two entry points:
//   recordPaidCheckout  called by the Stripe webhook. One order per paid checkout, whether or not the
//                       customer ever comes back to the intake form.
//   submitPaidOrder     called by the intake form. Saves the answers on the order, then hands them to the
//                       plan pipeline, and reports truthfully what the pipeline decided.
//
// Who decides whether a plan run may start: the database, in i2p_start_attempt, called by the pipeline as its
// first step (migration 004). This module never decides that. It saves the order, forwards it, and relays the
// answer. That is why a retry is always safe to send: the gate refuses a second run for the same payment.
//
// Neither function throws. Every failure is reported to the owner through deps.notify.
// Dependencies are passed in so the logic can be tested without Stripe, a database or a network.

export const PLAN_BY_AMOUNT: Record<number, string> = {
  2500: 'Starter',
  5000: 'Growth',
};

// Payment Link sessions carry no custom metadata, so the plan is identified by the amount charged, in cents.
export function planForAmount(amountTotal: number | null | undefined): string | null {
  return PLAN_BY_AMOUNT[amountTotal ?? 0] ?? null;
}

/** The parts of a Stripe Checkout Session this module reads. */
export type PaidSession = {
  id: string;
  payment_status: string;
  amount_total: number | null;
  currency: string | null;
  livemode: boolean;
  created: number;
  customer_details?: { email?: string | null; name?: string | null } | null;
};

export type OrderFacts = {
  session_id: string;
  email: string | null;
  customer_name: string | null;
  amount_total: number | null;
  currency: string | null;
  plan_type: string | null;
  livemode: boolean;
  checkout_created_at: string;
};

/** What the gate answered. null means the pipeline accepted the order and gave no gate answer. */
export type GateDecision = 'start' | 'in_progress' | 'already_completed' | null;

export type ForwardResult =
  | { ok: true; decision: GateDecision }
  /** mayHaveArrived is true when the pipeline could have accepted the order even though no answer came back. */
  | { ok: false; error: string; mayHaveArrived: boolean };

export type OrderDeps = {
  /** Records a paid checkout. inserted is false, with no error, when the order already existed. Must not throw. */
  recordPayment: (facts: OrderFacts) => Promise<{ inserted: boolean; error?: string }>;
  /**
   * Saves the intake answers on the order and takes a short hold for the hand-off.
   * accept: saved, call the pipeline. in_progress and already_completed: do not call it.
   */
  recordIntake: (
    facts: OrderFacts,
    intake: Record<string, unknown>
  ) => Promise<{ decision?: 'accept' | 'in_progress' | 'already_completed'; error?: string }>;
  /** Records that the hand-off failed. Answers with the order's status afterwards, which shows whether the pipeline started anyway. */
  markSubmitFailed: (sessionId: string, error: string) => Promise<{ status?: string; error?: string }>;
  /** Records that the pipeline accepted the order without a gate answer. */
  markSubmitted: (sessionId: string) => Promise<{ error?: string }>;
  /** Hands the intake to the plan pipeline. Must not throw. */
  forward: (payload: Record<string, unknown>) => Promise<ForwardResult>;
  /** Tells the owner. Fire and forget. */
  notify: (subject: string, body: string) => void;
};

export function orderFacts(session: PaidSession): OrderFacts {
  return {
    session_id: session.id,
    email: session.customer_details?.email ?? null,
    customer_name: session.customer_details?.name ?? null,
    amount_total: session.amount_total ?? null,
    currency: session.currency ?? null,
    plan_type: planForAmount(session.amount_total),
    livemode: session.livemode === true,
    checkout_created_at: new Date(session.created * 1000).toISOString(),
  };
}

function money(facts: OrderFacts): string {
  if (facts.amount_total === null) return 'amount not reported';
  return `${(facts.amount_total / 100).toFixed(2)} ${(facts.currency ?? '').toUpperCase()}`.trim();
}

function who(facts: OrderFacts): string {
  return [
    `Email: ${facts.email ?? 'not reported by Stripe'}`,
    `Name: ${facts.customer_name ?? 'not reported by Stripe'}`,
    `Plan: ${facts.plan_type ?? 'unknown (the amount matches no plan)'}`,
    `Amount: ${money(facts)}`,
    `Stripe session: ${facts.session_id}`,
    `Mode: ${facts.livemode ? 'live' : 'TEST'}`,
  ].join('\n');
}

const message = (err: unknown): string => (err instanceof Error ? err.message : String(err));

// A dependency that breaks its promise not to throw is treated as a reported failure, never as success.
async function safely<T>(run: () => Promise<T>, onThrow: (error: string) => T): Promise<T> {
  try {
    return await run();
  } catch (err) {
    return onThrow(message(err));
  }
}

export type PaymentOutcome = 'recorded' | 'duplicate' | 'not_paid' | 'failed';

export async function recordPaidCheckout(session: PaidSession, deps: OrderDeps): Promise<PaymentOutcome> {
  if (session.payment_status !== 'paid') return 'not_paid';
  const facts = orderFacts(session);

  const record = await safely(
    () => deps.recordPayment(facts),
    (error): { inserted: boolean; error?: string } => ({ inserted: false, error })
  );
  if (record.error) {
    console.error('ORDERS: recording a payment failed', record.error);
    deps.notify(
      'FAILED to record a payment',
      `Stripe reports a paid checkout and it could not be saved. Stripe will send it again.\n\n${who(facts)}\n\nError: ${record.error}`
    );
    return 'failed';
  }
  if (!record.inserted) return 'duplicate';

  deps.notify(
    `Payment received: ${facts.plan_type ?? 'unknown product'} (${money(facts)})`,
    `${who(facts)}\n\nThe customer has not submitted their intake answers yet. A second email arrives when they do. If they never do, the order watchdog reports it.`
  );
  return 'recorded';
}

export type SubmitResult =
  /** The pipeline took the order and a plan run started. */
  | { outcome: 'started' }
  /** The order is already being worked on. Nothing new was started. */
  | { outcome: 'in_progress' }
  /** A plan already exists for this payment. Nothing new was started. */
  | { outcome: 'already_completed' }
  /** The order could not be saved, so it was not sent. The customer can try again. */
  | { outcome: 'record_failed' }
  /** The pipeline did not take the order. The answers are saved and a retry is accepted. */
  | { outcome: 'forward_failed' };

export async function submitPaidOrder(
  session: PaidSession,
  payload: Record<string, unknown>,
  deps: OrderDeps
): Promise<SubmitResult> {
  const facts = orderFacts(session);

  // 1. Save the answers on the order before anything can lose them. The order is what stops one payment
  //    being used twice, so if it cannot be saved the submission stops here and the customer may retry.
  const saved = await safely(
    () => deps.recordIntake(facts, payload),
    (error): { decision?: 'accept' | 'in_progress' | 'already_completed'; error?: string } => ({ error })
  );
  if (saved.error || !saved.decision) {
    const reason = saved.error ?? 'the order record gave no answer';
    console.error('ORDERS: saving the order failed', reason);
    deps.notify(
      'FAILED submission - the order could not be saved',
      `A paid customer submitted their intake and it was stopped before reaching the pipeline, because the order record could not be written. They were told to try again. Their answers were NOT saved.\n\n${who(facts)}\n\nError: ${reason}`
    );
    return { outcome: 'record_failed' };
  }
  if (saved.decision === 'in_progress') return { outcome: 'in_progress' };
  if (saved.decision === 'already_completed') return { outcome: 'already_completed' };

  // 2. Hand the order to the pipeline. The pipeline's gate decides whether a run starts.
  const sent = await safely(
    () => deps.forward(payload),
    (error): ForwardResult => ({ ok: false, error, mayHaveArrived: true })
  );

  if (sent.ok) {
    if (sent.decision === 'in_progress') return { outcome: 'in_progress' };
    if (sent.decision === 'already_completed') return { outcome: 'already_completed' };
    if (sent.decision === null) {
      // The pipeline has not been changed to use the gate yet. Record the acceptance here instead.
      const marked = await safely(() => deps.markSubmitted(facts.session_id), (error): { error?: string } => ({ error }));
      if (marked.error) {
        console.error('ORDERS: marking the order submitted failed', marked.error);
        deps.notify(
          'Order accepted by the pipeline, but its record was NOT updated',
          `The pipeline has this order. Its record still says it is being handed over, so the watchdog may report it. No action is needed for the customer.\n\n${who(facts)}\n\nError: ${marked.error}`
        );
      }
    }
    return { outcome: 'started' };
  }

  // 3. No acceptance came back. Record the failure, and read the order to see whether the pipeline
  //    started anyway: the gate sets the order to generating the moment it authorises a run.
  console.error('ORDERS: the pipeline call failed', sent.error);
  const marked = await safely(
    () => deps.markSubmitFailed(facts.session_id, sent.error),
    (error): { status?: string; error?: string } => ({ error })
  );
  if (marked.status === 'generating' || marked.status === 'generated') {
    console.warn('ORDERS: no reply reached the site, but the order record shows the pipeline started');
    return { outcome: 'started' };
  }

  deps.notify(
    'FAILED submission - a paid order did not reach the pipeline',
    [
      who(facts),
      '',
      `Error: ${sent.error}`,
      'The customer was told to try again, and their retry will be accepted.',
      'Their answers are saved in i2p_orders.intake.',
      sent.mayHaveArrived
        ? 'No answer came back, so the pipeline may have received the order. If it did, the gate stops a second run for this payment.'
        : 'The pipeline refused the order, so no run started.',
      marked.error ? `The order record could not be marked as failed (${marked.error}).` : '',
    ]
      .filter((line, i) => line !== '' || i === 1)
      .join('\n')
  );
  return { outcome: 'forward_failed' };
}
