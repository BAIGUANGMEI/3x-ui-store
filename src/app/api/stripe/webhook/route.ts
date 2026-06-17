import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getOrderByStripeSession, markOrderPaid } from "@/lib/db";
import { requireEnv } from "@/lib/env";
import { fulfillOrder } from "@/lib/fulfillment";
import { getStripe } from "@/lib/stripe";

async function handleCheckoutSession(session: Stripe.Checkout.Session) {
  if (session.payment_status !== "paid") {
    return;
  }

  const order =
    (session.metadata?.orderId ? null : getOrderByStripeSession(session.id)) ||
    (session.metadata?.orderId ? getOrderByStripeSession(session.id) : null);
  const orderId = Number(session.metadata?.orderId || order?.id);

  if (!orderId) {
    throw new Error(`Cannot resolve order for Stripe session ${session.id}.`);
  }

  markOrderPaid(
    orderId,
    typeof session.payment_intent === "string" ? session.payment_intent : null,
  );
  await fulfillOrder(orderId);
}

export async function POST(request: Request) {
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe-signature header." }, { status: 400 });
  }

  const body = await request.text();
  let event: Stripe.Event;

  try {
    event = getStripe().webhooks.constructEvent(body, signature, requireEnv("STRIPE_WEBHOOK_SECRET"));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook signature.";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  try {
    if (
      event.type === "checkout.session.completed" ||
      event.type === "checkout.session.async_payment_succeeded"
    ) {
      await handleCheckoutSession(event.data.object as Stripe.Checkout.Session);
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Webhook handling failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
