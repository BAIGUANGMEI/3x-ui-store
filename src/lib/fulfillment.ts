import {
  getOrderById,
  getUserById,
  markOrderFulfilled,
  markOrderFulfillmentFailed,
  setOrderProvisioning,
  updateOrderTraffic,
  type StoreOrder,
} from "@/lib/db";
import { buildSubscriptionUrl, createXuiClient, getXuiClientTraffic, getXuiSubLinks, randomSubId } from "@/lib/3xui";
import { planTrafficBytes, type StorePlan } from "@/lib/plans";

function clientEmailForOrder(order: StoreOrder): string {
  return `store-u${order.userId}-o${order.id}`;
}

function planFromOrder(order: StoreOrder): StorePlan {
  return JSON.parse(order.planSnapshot) as StorePlan;
}

export async function fulfillOrder(orderId: number): Promise<StoreOrder> {
  const order = getOrderById(orderId);

  if (!order) {
    throw new Error("Order not found.");
  }

  if (order.status === "fulfilled") {
    return order;
  }

  if (!order.paidAt) {
    throw new Error("Order is not paid yet.");
  }

  const user = getUserById(order.userId);

  if (!user) {
    throw new Error("Order user not found.");
  }

  const plan = planFromOrder(order);
  const clientEmail = order.clientEmail || clientEmailForOrder(order);
  const subId = order.subId || randomSubId();
  const expiresAt = Date.now() + plan.days * 24 * 60 * 60 * 1000;
  const trafficBytes = planTrafficBytes(plan);

  setOrderProvisioning(order.id, clientEmail, subId);

  try {
    await createXuiClient({
      email: clientEmail,
      subId,
      trafficBytes,
      expiresAt,
      limitIp: plan.limitIp,
      inboundIds: plan.inboundIds,
      comment: `${plan.name} for ${user.email}`,
    });

    const directLinks = await getXuiSubLinks(subId).catch(() => []);
    const subscriptionUrl = buildSubscriptionUrl(subId);

    markOrderFulfilled({
      orderId: order.id,
      clientEmail,
      subId,
      subscriptionUrl,
      directLinks,
      expiresAt,
      trafficTotal: trafficBytes,
    });

    return getOrderById(order.id)!;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown 3x-ui fulfillment error.";
    markOrderFulfillmentFailed(order.id, message);
    throw error;
  }
}

export async function syncOrderTraffic(orderId: number): Promise<StoreOrder> {
  const order = getOrderById(orderId);

  if (!order?.clientEmail) {
    throw new Error("Order does not have a 3x-ui client yet.");
  }

  const traffic = await getXuiClientTraffic(order.clientEmail);

  updateOrderTraffic({
    orderId,
    up: traffic.up,
    down: traffic.down,
    total: traffic.total,
    expiresAt: traffic.expiryTime,
  });

  return getOrderById(orderId)!;
}
