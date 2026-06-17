import { NextResponse, type NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getOrderById } from "@/lib/db";
import { syncOrderTraffic } from "@/lib/fulfillment";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ orderId: string }> },
) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth", request.url), { status: 303 });
  }

  const { orderId } = await context.params;
  const order = getOrderById(Number(orderId));

  if (!order || order.userId !== user.id) {
    return NextResponse.redirect(new URL("/dashboard?error=订单不存在。", request.url), {
      status: 303,
    });
  }

  try {
    await syncOrderTraffic(order.id);
    return NextResponse.redirect(new URL(`/dashboard/subscriptions/${order.id}?sync=success`, request.url), {
      status: 303,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "同步流量失败。";
    const url = new URL(`/dashboard/subscriptions/${order.id}`, request.url);
    url.searchParams.set("error", message);
    return NextResponse.redirect(url, { status: 303 });
  }
}
