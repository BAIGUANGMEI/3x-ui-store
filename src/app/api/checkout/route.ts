import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { attachStripeSession, createOrder, updateUserStripeCustomer } from "@/lib/db";
import { getAppUrl } from "@/lib/env";
import { getPlan } from "@/lib/plans";
import { getStripe } from "@/lib/stripe";

function redirectWithError(request: NextRequest, message: string) {
  const url = new URL("/dashboard/plans", request.url);
  url.searchParams.set("error", message);
  return NextResponse.redirect(url, { status: 303 });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth", request.url), { status: 303 });
  }

  const form = await request.formData();
  const planId = String(form.get("planId") || "");
  const plan = getPlan(planId);

  if (!plan) {
    return redirectWithError(request, "套餐不存在。");
  }

  try {
    const stripe = getStripe();
    const order = createOrder(user.id, plan);
    let customerId = user.stripeCustomerId;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: {
          storeUserId: String(user.id),
        },
      });
      customerId = customer.id;
      updateUserStripeCustomer(user.id, customerId);
    }

    const appUrl = getAppUrl(request.url);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      customer: customerId,
      allow_promotion_codes: true,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: plan.currency,
            unit_amount: plan.priceCents,
            product_data: {
              name: plan.name,
              description: `${plan.trafficGb}GB / ${plan.days} 天 / ${plan.limitIp} IP`,
            },
          },
        },
      ],
      metadata: {
        orderId: String(order.id),
        userId: String(user.id),
        planId: plan.id,
      },
      success_url: `${appUrl}/dashboard/subscriptions?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${appUrl}/dashboard/plans?checkout=cancelled`,
    });

    attachStripeSession(order.id, session.id);

    if (!session.url) {
      throw new Error("Stripe did not return a checkout URL.");
    }

    return NextResponse.redirect(session.url, { status: 303 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Stripe checkout failed.";
    return redirectWithError(request, message);
  }
}
