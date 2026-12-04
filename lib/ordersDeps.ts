// The real dependencies for lib/orders.ts: the order functions from migration 004, the n8n webhook for the plan
// pipeline, and the n8n alert webhook for the owner. Kept apart from the logic so the logic can be tested alone.
//
// The site never writes i2p_orders directly. Every write goes through a database function, which is where the
// rules live.
import { supabase } from './supabase';
import { notify } from './notify';
import type { GateDecision, OrderDeps } from './orders';

const GATE_ANSWERS = new Set(['start', 'in_progress', 'already_completed']);
const INTAKE_ANSWERS = new Set(['accept', 'in_progress', 'already_completed']);

export const orderDeps: OrderDeps = {
  async recordPayment(facts) {
    const { data, error } = await supabase.rpc('i2p_record_payment', { p_order: facts });
    if (error) return { inserted: false, error: error.message };
    return { inserted: data === true };
  },

  async recordIntake(facts, intake) {
    const { data, error } = await supabase.rpc('i2p_record_intake', { p_order: facts, p_intake: intake });
    if (error) return { error: error.message };
    if (typeof data !== 'string' || !INTAKE_ANSWERS.has(data)) {
      return { error: `i2p_record_intake answered ${JSON.stringify(data)}` };
    }
    return { decision: data as 'accept' | 'in_progress' | 'already_completed' };
  },

  async markSubmitFailed(sessionId, error) {
    const { data, error: rpcError } = await supabase.rpc('i2p_mark_submit_failed', { p_session_id: sessionId, p_error: error });
    if (rpcError) return { error: rpcError.message };
    return { status: typeof data === 'string' ? data : undefined };
  },

  async markSubmitted(sessionId) {
    const { error } = await supabase.rpc('i2p_mark_submitted', { p_session_id: sessionId });
    return error ? { error: error.message } : {};
  },

  async forward(payload) {
    const url = process.env.N8N_I2P_WEBHOOK_URL;
    if (!url) return { ok: false, error: 'N8N_I2P_WEBHOOK_URL is not set', mayHaveArrived: false };
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const secret = process.env.N8N_WEBHOOK_SECRET;
    if (secret) headers['X-Webhook-Secret'] = secret;
    else console.warn('N8N_WEBHOOK_SECRET is not set: the pipeline call is unauthenticated and will be refused');

    let res: Response;
    try {
      res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload), signal: AbortSignal.timeout(175_000) });
    } catch (err) {
      // A timeout or a dropped connection: the pipeline may have started without an answer reaching us.
      return { ok: false, error: err instanceof Error ? err.message : String(err), mayHaveArrived: true };
    }
    // A refusal means the pipeline did not start.
    if (!res.ok) return { ok: false, error: `n8n responded ${res.status}`, mayHaveArrived: false };

    // Once the pipeline uses the gate it answers {"ok":true,"decision":"start"|"in_progress"|"already_completed"}.
    // Until then it answers {"ok":true}, which is read as no gate answer.
    let decision: GateDecision = null;
    try {
      const body: unknown = await res.json();
      const answer = body && typeof body === 'object' ? (body as { decision?: unknown }).decision : undefined;
      if (typeof answer === 'string' && GATE_ANSWERS.has(answer)) decision = answer as GateDecision;
    } catch {
      // An accepted order whose reply is not JSON is still accepted. It carries no gate answer.
    }
    return { ok: true, decision };
  },

  notify,
};
