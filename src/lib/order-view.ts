import type { OrderStatus, StoreOrder } from "@/lib/db";
import type { StorePlan } from "@/lib/plans";

export const orderStatusText: Record<OrderStatus, string> = {
  pending: "待支付",
  paid: "已支付，等待开通",
  fulfilled: "已开通",
  fulfillment_failed: "开通失败",
};

export const orderStatusClass: Record<OrderStatus, string> = {
  pending: "border border-[#dfe7dc] bg-[#f8faf6] text-[#526052]",
  paid: "border border-sky-200 bg-sky-50 text-sky-800",
  fulfilled: "border border-[#b8f8c7] bg-[#ecfff0] text-[#17612f]",
  fulfillment_failed: "border border-red-200 bg-red-50 text-red-800",
};

export function planFromOrder(order: StoreOrder): StorePlan {
  return JSON.parse(order.planSnapshot) as StorePlan;
}

export function directLinksFromOrder(order: StoreOrder): string[] {
  return order.directLinksJson ? (JSON.parse(order.directLinksJson) as string[]) : [];
}

export function orderUsedBytes(order: StoreOrder): number {
  return Number(order.trafficUp || 0) + Number(order.trafficDown || 0);
}

export function orderUsagePercent(order: StoreOrder): number {
  const total = Number(order.trafficTotal || 0);

  if (!total) {
    return 0;
  }

  return Math.min(100, Math.round((orderUsedBytes(order) / total) * 100));
}
