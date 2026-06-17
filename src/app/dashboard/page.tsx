import {
  AlertTriangle,
  Gauge,
  QrCode,
  RefreshCcw,
  ShoppingBag,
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

type DashboardProps = {
  searchParams: Promise<{
    checkout?: string;
    error?: string;
    welcome?: string;
  }>;
};

function Notice({ params }: { params: Awaited<DashboardProps["searchParams"]> }) {
  if (params.error) {
    return (
      <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
        {params.error}
      </div>
    );
  }

  if (params.checkout === "success") {
    return (
      <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
        支付完成。订阅准备好后会出现在订阅栏目里。
      </div>
    );
  }

  if (params.welcome === "1") {
    return (
      <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
        注册成功，可以选择套餐开始购买。
      </div>
    );
  }

  return null;
}

function EmptyState() {
  return (
    <section className="rounded-[6px] border border-dashed border-[#cfd9cf] bg-white px-6 py-12 text-center">
      <Gauge className="mx-auto text-[#526052]" size={28} />
      <h2 className="mt-4 text-xl font-semibold">还没有订单</h2>
      <p className={cn("mt-2 text-sm", ui.mutedText)}>购买套餐后，这里会显示订单状态和订阅入口。</p>
      <Link className={cn(ui.primaryButton, "mt-5 h-10")} href="/dashboard/plans">
        <ShoppingBag size={16} />
        去选套餐
      </Link>
    </section>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <div className={cn("p-4", ui.panel)}>
      <p className={cn("text-sm", ui.mutedText)}>{label}</p>
      <p className={cn("mt-2 text-2xl font-semibold", ui.mono)}>{value}</p>
    </div>
  );
}

export default async function DashboardPage({ searchParams }: DashboardProps) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const orders = listOrdersForUser(user.id);
  const fulfilledCount = orders.filter((order) => order.status === "fulfilled").length;
  const pendingCount = orders.filter((order) => order.status !== "fulfilled").length;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8e2d4] pb-5">
        <div>
          <p className={ui.eyebrow}>Dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">控制台</h1>
          <p className={cn("mt-1 text-sm", ui.mutedText)}>{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className={cn(ui.primaryButton, "h-10")} href="/dashboard/plans">
            <ShoppingBag size={16} />
            购买套餐
          </Link>
          <Link className={cn(ui.secondaryButton, "h-10")} href="/dashboard/subscriptions">
            <QrCode size={16} />
            我的订阅
          </Link>
        </div>
      </header>

      <div className="mt-5">
        <Notice params={params} />
      </div>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        <MetricCard label="订单数" value={orders.length} />
        <MetricCard label="已开通" value={fulfilledCount} />
        <MetricCard label="待处理" value={pendingCount} />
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

              {order.errorMessage ? (
                <div className="mt-4 flex gap-2 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  {order.errorMessage}
                </div>
              ) : null}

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
                    订阅入口
                  </p>
                  <p className={cn("mt-2 text-sm", ui.mutedText)}>
                    {order.subscriptionUrl ? "二维码和直连节点在订阅详情中" : "等待开通后生成"}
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
