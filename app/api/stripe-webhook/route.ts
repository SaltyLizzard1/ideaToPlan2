// app/api/stripe-webhook/route.ts
// Stripe calls this when a checkout is paid. It records the payment in i2p_orders and tells the owner, so a
// customer who pays and never returns to the intake form is still known about.
//
// Set up in the Stripe dashboard: Developers > Webhooks > add endpoint
//   URL:    https://ideatoplan.to/api/stripe-webhook
//   Events: checkout.session.completed, checkout.session.async_payment_succeeded
// then put the endpoint's signing secret in Vercel as STRIPE_WEBHOOK_SECRET (Production) and redeploy.
//
// A 500 here is deliberate: Stripe resends an event that was not acknowledged, for up to three days.

import Stripe from "stripe";
import { notify } from "../../../lib/notify";
import { recordPaidCheckout } from "../../../lib/orders";
import { orderDeps } from "../../../lib/ordersDeps";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

const PAID_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    console.error("STRIPE WEBHOOK: STRIPE_WEBHOOK_SECRET is not set");
    notify(
      "Stripe webhook is NOT working",
      "Stripe sent an event and STRIPE_WEBHOOK_SECRET is not set in Vercel, so it could not be verified. Payments are not being recorded. Stripe will resend the event."
    );
    return Response.json({ error: "Webhook is not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return Response.json({ error: "Missing signature" }, { status: 400 });
  }

  // The signature covers the exact bytes Stripe sent, so the body is read as text and never re-serialised.
  const raw = await request.text();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(raw, signature, secret);
  } catch (err) {
    console.error("STRIPE WEBHOOK: signature check failed", err);
    return Response.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (!PAID_EVENTS.has(event.type)) {
    return Response.json({ received: true, ignored: event.type });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const outcome = await recordPaidCheckout(session, orderDeps);

  if (outcome === "failed") {
    return Response.json({ error: "The payment could not be recorded" }, { status: 500 });
  }
  return Response.json({ received: true, outcome });
}
