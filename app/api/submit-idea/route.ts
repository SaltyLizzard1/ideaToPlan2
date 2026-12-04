import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { supabase } from "../../../lib/supabase";
import { notify } from "../../../lib/notify";
import { checkRateLimit, clientIp } from "../../../lib/rateLimit";
import { parseClientReferenceId } from "../../../lib/stripe";
import { mergeMatches } from "../../../lib/quiz";
import { normalizeStage, normalizeAssetsInPlace } from "../../../lib/intakeState";
import { planForAmount, submitPaidOrder } from "../../../lib/orders";
import { orderDeps } from "../../../lib/ordersDeps";

export const maxDuration = 180;

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const ALLOWED_FIELDS = [
  "fullName",
  "email",
  "businessIdea",
  "targetAudience",
  "problem",
  "industry",
  "location",
  "revenueModel",
  "differentiation",
  "businessStage",
  "assetsInPlace",
  "existingAssets",
  "priorWork",
  "budget",
  "planGoal",
  "planType",
  "expedited24h",
  "founderBackground",
  "fundingAsk",
  "useOfFunds",
  "currentTraction",
  "exitVision",
  "loanAmount",
  "loanUse",
  "creditStanding",
  "existingDebt",
  "assetsCollateral",
  "currentRevenue",
  "yearsInBusiness",
  "stripeSessionId",
] as const;

const MAX_FIELD_LENGTH = 5000;
const MAX_BODY_LENGTH = 50000;

export async function POST(req: NextRequest) {
  try {
    // 0. Rate limit, checked before the body is consumed
    const allowed = await checkRateLimit(`submit-idea:${clientIp(req)}`, 10, 3600);
    if (!allowed) {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();

    // 1. Size caps
    if (JSON.stringify(body).length > MAX_BODY_LENGTH) {
      return NextResponse.json({ error: "Request body too large" }, { status: 413 });
    }
    for (const key of Object.keys(body)) {
      if (typeof body[key] === "string" && (body[key] as string).length > MAX_FIELD_LENGTH) {
        return NextResponse.json(
          { error: `Field "${key}" exceeds maximum length` },
          { status: 413 }
        );
      }
    }

    const sessionId = body.stripeSessionId;

    if (!sessionId || typeof sessionId !== "string" || !sessionId.startsWith("cs_")) {
      notify(
        "FAILED submission - payment verification",
        `Reason: missing or invalid session ID\nEmail: ${body?.email ?? "unknown"}`
      );
      return NextResponse.json({ error: "Missing payment reference" }, { status: 402 });
    }

    // 2. Verify the session is genuinely paid, server-side
    let session;
    try {
      session = await stripe.checkout.sessions.retrieve(sessionId);
    } catch {
      notify(
        "FAILED submission - payment verification",
        `Reason: Stripe session retrieval failed\nEmail: ${body?.email ?? "unknown"}\nStripe session: ${sessionId}`
      );
      return NextResponse.json({ error: "Invalid payment reference" }, { status: 402 });
    }

    if (session.payment_status !== "paid") {
      notify(
        "FAILED submission - payment verification",
        `Reason: payment_status is "${session.payment_status}"\nEmail: ${session.customer_details?.email ?? body?.email ?? "unknown"}\nStripe session: ${session.id}`
      );
      return NextResponse.json({ error: "Payment not completed" }, { status: 402 });
    }

    // 3. Fetch sourceMatch from client_reference_id (server-side only, never from the request body)
    let sourceMatch: Record<string, unknown> | null = null;
    const clientRefId = session.client_reference_id;
    if (clientRefId) {
      const parsed = parseClientReferenceId(clientRefId);
      if (parsed) {
        const { resultId, matchIndex } = parsed;
        try {
          const { data, error } = await supabase
            .from('quiz_results')
            .select('matches, details')
            .eq('id', resultId)
            .eq('site', 'i2p')
            .single();

          if (error) {
            console.error(`[submit-idea] Result not found: resultId=${resultId}, matchIndex=${matchIndex}, error=${error.message}`);
          } else if (data) {
            const merged = mergeMatches(data.matches, data.details);
            if (matchIndex >= 0 && matchIndex < merged.length) {
              sourceMatch = merged[matchIndex] as unknown as Record<string, unknown>;
            } else {
              console.error(`[submit-idea] Match index out of range: resultId=${resultId}, matchIndex=${matchIndex}, total=${merged.length}`);
            }
          }
        } catch (err) {
          console.error(`[submit-idea] Failed to fetch sourceMatch: resultId=${resultId}, matchIndex=${matchIndex}, error=${err}`);
        }
      } else {
        console.error(`[submit-idea] Malformed client_reference_id: ${clientRefId}`);
      }
    } else {
      console.error('[submit-idea] No client_reference_id in Stripe session');
    }

    // 4. Build what the plan pipeline receives: allowlisted fields only
    const verifiedPlanType = planForAmount(session.amount_total);

    const allowlisted: Record<string, unknown> = {};
    for (const field of ALLOWED_FIELDS) {
      if (Object.prototype.hasOwnProperty.call(body, field)) {
        allowlisted[field] = body[field];
      }
    }

    // Current-state answers are validated here so the pipeline only ever sees a known stage and a
    // well-formed checklist. A missing or malformed checklist is passed on as skipped (unknown).
    allowlisted.businessStage = normalizeStage(body.businessStage);
    allowlisted.assetsInPlace = normalizeAssetsInPlace(body.assetsInPlace);

    const payload: Record<string, unknown> = {
      ...allowlisted,
      // The session ID the pipeline stores is the verified one, never the browser's copy of it.
      stripeSessionId: session.id,
      verifiedPlanType,
      verifiedEmail: session.customer_details?.email ?? null,
    };

    // Add sourceMatch if available (fetched server-side, never from the request body)
    if (sourceMatch) {
      payload.sourceMatch = sourceMatch;
    }

    // 5. Save the answers on the order, then hand them to the pipeline. The database gate in the
    //    pipeline decides whether a plan run starts, so the same payment can never run twice and a
    //    retry is always safe. Each failure is reported to the owner from inside submitPaidOrder,
    //    with the customer's email and the Stripe session.
    const result = await submitPaidOrder(session, payload, orderDeps);

    if (result.outcome === "record_failed" || result.outcome === "forward_failed") {
      return NextResponse.json(
        { error: "Your submission was not received. Your payment is safe. Please try again." },
        { status: result.outcome === "record_failed" ? 500 : 502 }
      );
    }

    // The order is already being worked on, or already has a plan. Nothing new was started, and the
    // customer is told which, so "received" is never shown for a run that did not start.
    if (result.outcome === "in_progress" || result.outcome === "already_completed") {
      return NextResponse.json({ ok: true, state: result.outcome });
    }

    notify(
      `New plan submission: ${verifiedPlanType ?? "unknown"}`,
      `Name: ${body.fullName ?? "unknown"}\nEmail: ${session.customer_details?.email ?? body.email ?? "unknown"}\nStripe session: ${session.id}\nIdea: ${String(body.businessIdea ?? "").slice(0, 400)}`
    );
    return NextResponse.json({ ok: true, state: "started" });
  } catch (err) {
    console.error("IdeaToPlan submission error:", err);
    notify(
      "FAILED submission - server error",
      `Error: ${err instanceof Error ? err.message : String(err)}`
    );
    return NextResponse.json({ error: "Submission failed" }, { status: 500 });
  }
}
