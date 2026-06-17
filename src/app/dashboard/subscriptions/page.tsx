import {
  Gauge,
  QrCode,
  RefreshCcw,
  ShoppingBag,
  Signal,
} from "lucide-react";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { listOrdersForUser } from "@/lib/db";
import { formatBytes, formatDate, formatDateTime } from "@/lib/format";
import {
  orderStatusClass,
  orderStatusText,
  orderUsagePercent,
  orderUsedBytes,
  planFromOrder,
} from "@/lib/order-view";
import { formatPlanPrice } from "@/lib/plans";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

type DashboardSubscriptionsPageProps = {
  searchParams: Promise<{
    checkout?: string;
    error?: string;
  }>;
};

function Notice({ error, checkout }: { error?: string; checkout?: string }) {
  if (error) {
    return (
      <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
        {error}
      </div>
    );
  }

  if (checkout === "success") {
    return (
      <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
        支付完成。Stripe webhook 收到事件后会自动开通，订阅准备好后会出现在这里。
      </div>
    );
  }

  return null;
}

function EmptyState() {
  return (
    <section className="rounded-[6px] border border-dashed border-[#cfd9cf] bg-white px-6 py-12 text-center">
      <QrCode className="mx-auto text-[#526052]" size={30} />
      <h2 className="mt-4 text-xl font-semibold">还没有订阅</h2>
      <p className={cn("mt-2 text-sm", ui.mutedText)}>购买套餐后，这里会集中显示订阅入口和状态。</p>
      <Link className={cn(ui.primaryButton, "mt-5 h-10")} href="/dashboard/plans">
        <ShoppingBag size={16} />
        去选套餐
      </Link>
    </section>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof QrCode;
  label: string;
  value: number;
}) {
  return (
    <div className={cn("p-4", ui.panel)}>
      <Icon className="text-[#237a3d]" size={18} />
      <p className={cn("mt-3 text-sm", ui.mutedText)}>{label}</p>
      <p className={cn("mt-1 text-2xl font-semibold", ui.mono)}>{value}</p>
    </div>
  );
}

export default async function DashboardSubscriptionsPage({
  searchParams,
}: DashboardSubscriptionsPageProps) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const orders = listOrdersForUser(user.id);
  const fulfilledOrders = orders.filter((order) => order.status === "fulfilled");

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8e2d4] pb-5">
        <div>
          <p className={ui.eyebrow}>Subscriptions</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">我的订阅</h1>
          <p className={cn("mt-1 text-sm", ui.mutedText)}>{user.email}</p>
        </div>
      </header>

      <div className="mt-5">
        <Notice checkout={params.checkout} error={params.error} />
      </div>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        <StatCard icon={QrCode} label="订阅数量" value={orders.length} />
        <StatCard icon={Signal} label="可用订阅" value={fulfilledOrders.length} />
        <StatCard icon={Gauge} label="待处理" value={orders.filter((order) => order.status !== "fulfilled").length} />
      </section>

      <section className="mt-6 space-y-4">
        {orders.length === 0 ? <EmptyState /> : null}
        {orders.map((order) => {
          const plan = planFromOrder(order);
          const percent = orderUsagePercent(order);

          return (
            <article className={cn("p-5", ui.panel)} key={order.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-semibold text-[#101713]">{plan.name}</h2>
                    <span className={cn("rounded-[6px] px-2 py-1 text-xs font-semibold", orderStatusClass[order.status])}>
                      {orderStatusText[order.status]}
                    </span>
                  </div>
                  <p className={cn("mt-1 text-sm", ui.mutedText)}>
                    订单 #{order.id} · {formatPlanPrice(plan)} · 创建于 {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {order.status === "fulfillment_failed" || order.status === "paid" ? (
                    <form action={`/api/orders/${order.id}/fulfill`} method="post">
                      <button className={cn(ui.primaryButton, "h-9 px-3")}>
                        <RefreshCcw size={15} />
                        重试开通
                      </button>
                    </form>
                  ) : null}
                  <Link
                    className={cn(ui.secondaryButton, "h-9 px-3")}
                    href={`/dashboard/subscriptions/${order.id}`}
                  >
                    <QrCode size={15} />
                    查看订阅
                  </Link>
                </div>
              </div>

              <div className="mt-5 grid gap-4 md:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#73806f]">流量</p>
                  <p className={cn("mt-2 text-sm", ui.mutedText)}>
                    {formatBytes(orderUsedBytes(order))} / {formatBytes(order.trafficTotal)}
                  </p>
                  <div className="mt-2 h-2 rounded-full bg-[#e4ebe0]">
                    <div className="h-2 rounded-full bg-[#237a3d]" style={{ width: `${percent}%` }} />
                  </div>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#73806f]">
                    到期时间
                  </p>
                  <p className={cn("mt-2 text-sm", ui.mutedText)}>{formatDate(order.expiresAt)}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#73806f]">
                    订阅状态
                  </p>
                  <p className={cn("mt-2 text-sm", ui.mutedText)}>
                    {order.subscriptionUrl ? "二维码与链接已准备好" : "等待开通结果"}
                  </p>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </>
  );
}
