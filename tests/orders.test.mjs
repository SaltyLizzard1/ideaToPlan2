// Run: node --experimental-strip-types --test tests/orders.test.mjs
// Mocked: the order record, the plan pipeline and the alert webhook are in-memory stand-ins. No network, no real
// records. The database rules themselves (the gate, the lease, fencing) are tested against a real Postgres engine
// in migrations/004_test.pglite.mjs. This file tests what the site does with the answers it gets.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recordPaidCheckout, submitPaidOrder, planForAmount } from '../lib/orders.ts';

const session = (over = {}) => ({
  id: 'cs_test_1',
  payment_status: 'paid',
  amount_total: 5000,
  currency: 'usd',
  livemode: false,
  created: 1796256000,
  customer_details: { email: 'pat@example.com', name: 'Pat Example' },
  ...over,
});

// A stand-in for the order record and the pipeline. gate is what the pipeline answers:
// 'start', 'in_progress', 'already_completed', or null for a pipeline that does not use the gate yet.
const makeWorld = ({ gate = 'start', ...fail } = {}) => {
  const orders = new Map();
  const forwarded = [];
  const sent = [];
  const world = { orders, forwarded, sent, fail, gate };
  world.deps = {
    recordPayment: async (facts) => {
      if (fail.recordPaymentThrows) throw new Error('connection reset');
      if (fail.recordPayment) return { inserted: false, error: 'function i2p_record_payment does not exist' };
      if (orders.has(facts.session_id)) return { inserted: false };
      orders.set(facts.session_id, { ...facts, status: 'paid', intake: null });
      return { inserted: true };
    },
    recordIntake: async (facts, intake) => {
      if (fail.recordIntakeThrows) throw new Error('connection reset');
      if (fail.recordIntake) return { error: 'function i2p_record_intake does not exist' };
      const row = orders.get(facts.session_id) ?? { ...facts, status: 'paid' };
      if (row.status === 'generated') return { decision: 'already_completed' };
      if (['generating', 'submitted', 'submitting'].includes(row.status)) return { decision: 'in_progress' };
      orders.set(facts.session_id, { ...row, intake, status: 'submitting' });
      return { decision: 'accept' };
    },
    markSubmitFailed: async (sessionId, error) => {
      if (fail.markSubmitFailed) return { error: 'update failed' };
      const row = orders.get(sessionId);
      if (row.status === 'submitting') Object.assign(row, { status: 'submit_failed', last_error: error });
      return { status: row.status };
    },
    markSubmitted: async (sessionId) => {
      if (fail.markSubmitted) return { error: 'update failed' };
      const row = orders.get(sessionId);
      if (row.status === 'submitting') row.status = 'submitted';
      return {};
    },
    forward: async (payload) => {
      if (world.fail.forwardThrows) throw new Error('unexpected');
      if (world.fail.forwardRefused) return { ok: false, error: 'n8n responded 404', mayHaveArrived: false };
      // The reply is lost. With startedAnyway the pipeline's gate had already authorised the run.
      if (world.fail.forwardTimeout) {
        if (world.fail.startedAnyway) orders.get(payload.stripeSessionId).status = 'generating';
        return { ok: false, error: 'The operation was aborted due to timeout', mayHaveArrived: true };
      }
      forwarded.push(payload);
      if (world.gate === 'start') orders.get(payload.stripeSessionId).status = 'generating';
      return { ok: true, decision: world.gate };
    },
    notify: (subject, body) => sent.push({ subject, body }),
  };
  return world;
};

const answers = { fullName: 'Pat Example', businessIdea: 'A mobile bike repair van', stripeSessionId: 'cs_test_1' };

test('the plan is read from the amount charged', () => {
  assert.equal(planForAmount(2500), 'Starter');
  assert.equal(planForAmount(5000), 'Growth');
  assert.equal(planForAmount(4000), null);
  assert.equal(planForAmount(null), null);
});

// ---- Criterion 1: the customer pays and never submits the form ----

test('a paid checkout is recorded once and the owner is told once', async () => {
  const w = makeWorld();
  assert.equal(await recordPaidCheckout(session(), w.deps), 'recorded');
  assert.equal(w.orders.get('cs_test_1').status, 'paid');
  assert.equal(w.orders.get('cs_test_1').plan_type, 'Growth');
  assert.equal(w.sent.length, 1);
  assert.match(w.sent[0].subject, /^Payment received: Growth \(50\.00 USD\)$/);
  assert.match(w.sent[0].body, /pat@example\.com/);
  assert.match(w.sent[0].body, /cs_test_1/);
  assert.match(w.sent[0].body, /Mode: TEST/);

  // Stripe resends the same event.
  assert.equal(await recordPaidCheckout(session(), w.deps), 'duplicate');
  assert.equal(w.sent.length, 1);
});

test('an unpaid checkout is not recorded', async () => {
  const w = makeWorld();
  assert.equal(await recordPaidCheckout(session({ payment_status: 'unpaid' }), w.deps), 'not_paid');
  assert.equal(w.orders.size, 0);
  assert.equal(w.sent.length, 0);
});

test('a payment that cannot be saved is reported as failed, so Stripe resends it', async () => {
  for (const fail of [{ recordPayment: true }, { recordPaymentThrows: true }]) {
    const w = makeWorld(fail);
    assert.equal(await recordPaidCheckout(session(), w.deps), 'failed');
    assert.equal(w.sent.length, 1);
    assert.match(w.sent[0].subject, /FAILED to record a payment/);
    assert.match(w.sent[0].body, /pat@example\.com/);
  }
});

test('a payment at an amount that matches no plan is still recorded', async () => {
  const w = makeWorld();
  assert.equal(await recordPaidCheckout(session({ amount_total: 4000 }), w.deps), 'recorded');
  assert.equal(w.orders.get('cs_test_1').plan_type, null);
  assert.match(w.sent[0].subject, /unknown product/);
});

// ---- Criterion 2 and the normal path ----

test('a submission saves the answers, then reaches the pipeline, and reports that a run started', async () => {
  const w = makeWorld();
  await recordPaidCheckout(session(), w.deps);
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.equal(w.forwarded.length, 1);
  assert.deepEqual(w.orders.get('cs_test_1').intake, answers);
  assert.equal(w.orders.get('cs_test_1').status, 'generating');
  // Only the payment email: a successful submission raises no alert from this module.
  assert.equal(w.sent.length, 1);
});

test('a submission that arrives before the Stripe event still creates the order', async () => {
  const w = makeWorld();
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.equal(await recordPaidCheckout(session(), w.deps), 'duplicate');
  assert.equal(w.orders.get('cs_test_1').status, 'generating');
  assert.equal(w.sent.length, 0);
});

// ---- Criterion 13: the customer is told what the gate decided ----

test('criterion 13: a retry while a run is under way is in progress, and the pipeline is not called again', async () => {
  const w = makeWorld();
  await submitPaidOrder(session(), answers, w.deps);
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'in_progress' });
  assert.equal(w.forwarded.length, 1);
});

test('criterion 13: a retry after a plan exists is already completed, and the pipeline is not called again', async () => {
  const w = makeWorld();
  await submitPaidOrder(session(), answers, w.deps);
  w.orders.get('cs_test_1').status = 'generated';
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'already_completed' });
  assert.equal(w.forwarded.length, 1);
});

test('criterion 13: when the pipeline itself answers in progress or completed, that is what is reported', async () => {
  for (const gate of ['in_progress', 'already_completed']) {
    const w = makeWorld({ gate });
    assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: gate });
    assert.equal(w.sent.length, 0);
  }
});

// ---- Criterion 3: the pipeline call fails ----

test('criterion 3: when the pipeline refuses the order the answers are kept and the retry is accepted', async () => {
  const w = makeWorld({ forwardRefused: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'forward_failed' });
  assert.equal(w.orders.get('cs_test_1').status, 'submit_failed');
  assert.equal(w.orders.get('cs_test_1').last_error, 'n8n responded 404');
  assert.deepEqual(w.orders.get('cs_test_1').intake, answers);

  assert.equal(w.sent.length, 1);
  const alert = w.sent[0];
  assert.match(alert.subject, /a paid order did not reach the pipeline/);
  assert.match(alert.body, /pat@example\.com/);
  assert.match(alert.body, /cs_test_1/);
  assert.match(alert.body, /n8n responded 404/);
  assert.match(alert.body, /retry will be accepted/);
  assert.match(alert.body, /answers are saved/);
  assert.match(alert.body, /no run started/);

  // The pipeline comes back and the customer tries again with the same payment.
  w.fail.forwardRefused = false;
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.equal(w.forwarded.length, 1);
});

test('a timeout with no run started is a failure the customer can retry', async () => {
  const w = makeWorld({ forwardTimeout: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'forward_failed' });
  assert.match(w.sent[0].body, /may have received the order/);
  assert.match(w.sent[0].body, /gate stops a second run/);
});

test('a lost reply from a pipeline that did start is reported as started, with no false alarm', async () => {
  const w = makeWorld({ forwardTimeout: true, startedAnyway: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.equal(w.orders.get('cs_test_1').status, 'generating');
  assert.equal(w.sent.length, 0);
});

test('a pipeline call that throws is treated as a failure, never as success', async () => {
  const w = makeWorld({ forwardThrows: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'forward_failed' });
  assert.equal(w.orders.get('cs_test_1').status, 'submit_failed');
});

test('if the failure cannot be recorded, the alert says so', async () => {
  const w = makeWorld({ forwardRefused: true, markSubmitFailed: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'forward_failed' });
  assert.match(w.sent[0].body, /could not be marked as failed/);
});

// ---- The order record is unavailable: nothing is sent, because the order is what prevents double use ----

test('when the order cannot be saved the submission stops, the pipeline is not called, and the owner is told', async () => {
  for (const fail of [{ recordIntake: true }, { recordIntakeThrows: true }]) {
    const w = makeWorld(fail);
    assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'record_failed' });
    assert.equal(w.forwarded.length, 0);
    assert.equal(w.sent.length, 1);
    assert.match(w.sent[0].subject, /the order could not be saved/);
    assert.match(w.sent[0].body, /pat@example\.com/);
    assert.match(w.sent[0].body, /NOT saved/);
  }
});

// ---- Before the pipeline uses the gate ----

test('a pipeline that gives no gate answer still counts as started, and the payment cannot be submitted twice', async () => {
  const w = makeWorld({ gate: null });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.equal(w.orders.get('cs_test_1').status, 'submitted');
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'in_progress' });
  assert.equal(w.forwarded.length, 1);
});

test('if that acceptance cannot be recorded, the order still counts as started and the owner is told', async () => {
  const w = makeWorld({ gate: null, markSubmitted: true });
  assert.deepEqual(await submitPaidOrder(session(), answers, w.deps), { outcome: 'started' });
  assert.match(w.sent[0].subject, /record was NOT updated/);
});
