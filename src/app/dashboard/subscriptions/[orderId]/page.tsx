import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Gauge,
  QrCode,
  RefreshCcw,
  RotateCw,
  Smartphone,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CopyButton, DownloadQrButton } from "@/components/copy-button";
import { requireUser } from "@/lib/auth";
import { getOrderById } from "@/lib/db";
import { formatBytes, formatDate, formatDateTime } from "@/lib/format";
import {
  directLinksFromOrder,
  orderStatusClass,
  orderStatusText,
  orderUsagePercent,
  orderUsedBytes,
  planFromOrder,
} from "@/lib/order-view";
import { formatPlanPrice } from "@/lib/plans";
import { createQrDataUrl } from "@/lib/qr";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

type DashboardSubscriptionDetailProps = {
  params: Promise<{
    orderId: string;
  }>;
  searchParams: Promise<{
    error?: string;
    retry?: string;
    sync?: string;
  }>;
};

function Notice({ error, retry, sync }: { error?: string; retry?: string; sync?: string }) {
  if (error) {
    return (
      <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
        {error}
      </div>
    );
  }

  if (retry === "success") {
    return (
      <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
        已重新尝试开通。
      </div>
    );
  }

  if (sync === "success") {
    return (
      <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
        流量状态已同步。
      </div>
    );
  }

  return null;
}

export default async function DashboardSubscriptionDetailPage({
  params,
  searchParams,
}: DashboardSubscriptionDetailProps) {
  const [user, routeParams, query] = await Promise.all([requireUser(), params, searchParams]);
  const order = getOrderById(Number(routeParams.orderId));

  if (!order || order.userId !== user.id) {
    notFound();
  }

  const plan = planFromOrder(order);
  const directLinks = directLinksFromOrder(order);
  const subscriptionQrDataUrl = order.subscriptionUrl
    ? await createQrDataUrl(order.subscriptionUrl)
    : null;
  const directLinksWithQr = await Promise.all(
    directLinks.map(async (link, index) => ({
      index,
      link,
      qrDataUrl: await createQrDataUrl(link),
    })),
  );
  const percent = orderUsagePercent(order);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8e2d4] pb-5">
        <div>
          <Link
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#237a3d]"
            href="/dashboard/subscriptions"
          >
            返回订阅列表
          </Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">{plan.name}</h1>
            <span className={cn("rounded-[6px] px-2 py-1 text-xs font-semibold", orderStatusClass[order.status])}>
              {orderStatusText[order.status]}
            </span>
          </div>
          <p className={cn("mt-2 text-sm", ui.mutedText)}>
            订单 #{order.id} · {formatPlanPrice(plan)} · 创建于 {formatDateTime(order.createdAt)}
          </p>
        </div>
      </header>

      <div className="mt-5">
        <Notice error={query.error} retry={query.retry} sync={query.sync} />
      </div>

      {order.errorMessage ? (
        <div className="mt-5 flex gap-2 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          {order.errorMessage}
        </div>
      ) : null}

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className={cn("p-4", ui.panel)}>
          <p className={cn("text-sm", ui.mutedText)}>流量使用</p>
          <p className={cn("mt-2 text-sm", ui.mutedText)}>
            {formatBytes(orderUsedBytes(order))} / {formatBytes(order.trafficTotal)}
          </p>
          <div className="mt-3 h-2 rounded-full bg-[#e4ebe0]">
            <div className="h-2 rounded-full bg-[#237a3d]" style={{ width: `${percent}%` }} />
          </div>
        </div>
        <div className={cn("p-4", ui.panel)}>
          <p className={cn("text-sm", ui.mutedText)}>到期时间</p>
          <p className={cn("mt-2 text-lg font-semibold", ui.mono)}>{formatDate(order.expiresAt)}</p>
        </div>
        <div className={cn("p-4", ui.panel)}>
          <p className={cn("text-sm", ui.mutedText)}>3x-ui 标识</p>
          <p className="mt-2 truncate font-mono text-sm font-semibold text-[#101713]">
            {order.clientEmail || "-"}
          </p>
        </div>
      </section>

      <section className={cn("mt-6 p-5", ui.panel)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#101713]">
            <CheckCircle2 size={16} className="text-[#237a3d]" />
            订阅导入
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
            {order.status === "fulfilled" ? (
              <form action={`/api/orders/${order.id}/sync`} method="post">
                <button className={cn(ui.secondaryButton, "h-9 px-3")}>
                  <RotateCw size={15} />
                  同步流量
                </button>
              </form>
            ) : null}
            {order.subscriptionUrl ? (
              <>
                <CopyButton value={order.subscriptionUrl} label="复制订阅" />
                <a
                  className={cn(ui.secondaryButton, "h-9 px-3")}
                  href={order.subscriptionUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  <ExternalLink size={15} />
                  打开
                </a>
                {subscriptionQrDataUrl ? (
                  <DownloadQrButton
                    dataUrl={subscriptionQrDataUrl}
                    filename={`flowpass-order-${order.id}-subscription-qr.png`}
                  />
                ) : null}
              </>
            ) : null}
          </div>
        </div>

        {order.subscriptionUrl ? (
          <div className="mt-5 grid gap-5 lg:grid-cols-[260px_1fr]">
            <div className={cn("p-4", ui.panelMuted)}>
              {subscriptionQrDataUrl ? (
                <Image
                  alt={`${plan.name} 订阅二维码`}
                  className="aspect-square w-full rounded-[6px] border border-[#dfe7dc] bg-white"
                  height={228}
                  src={subscriptionQrDataUrl}
                  unoptimized
                  width={228}
                />
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-[6px] border border-[#dfe7dc] bg-white text-[#526052]">
                  <QrCode size={40} />
                </div>
              )}
              <p className="mt-3 text-center text-xs text-zinc-500">
                手机客户端可直接扫码导入订阅
              </p>
            </div>
            <div className="min-w-0">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-zinc-800">
                <Smartphone size={16} className="text-[#237a3d]" />
                订阅链接
              </p>
              <code className="block min-w-0 overflow-x-auto rounded-[6px] bg-[#f8faf7] px-3 py-2 font-mono text-sm text-[#101713]">
                {order.subscriptionUrl}
              </code>
              <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
                <div className={cn("p-3", ui.panelMuted)}>
                  <p className="font-medium text-[#101713]">扫码</p>
                  <p className={cn("mt-1", ui.mutedText)}>适合手机端 App。</p>
                </div>
                <div className={cn("p-3", ui.panelMuted)}>
                  <p className="font-medium text-[#101713]">复制订阅</p>
                  <p className={cn("mt-1", ui.mutedText)}>适合桌面客户端。</p>
                </div>
                <div className={cn("p-3", ui.panelMuted)}>
                  <p className="font-medium text-[#101713]">直连节点</p>
                  <p className={cn("mt-1", ui.mutedText)}>用于不支持订阅的客户端。</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-[6px] border border-dashed border-[#cfd9cf] bg-[#f8faf7] px-5 py-8 text-center">
            <Gauge className="mx-auto text-[#526052]" size={28} />
            <h2 className="mt-3 text-lg font-semibold text-[#101713]">订阅还没准备好</h2>
            <p className={cn("mt-2 text-sm", ui.mutedText)}>
              支付完成后，系统会通过 3x-ui 自动开通并生成订阅链接。
            </p>
          </div>
        )}
      </section>

      <section className={cn("mt-6 p-5", ui.panel)}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-[#101713]">直连节点</h2>
            <p className={cn("mt-1 text-sm", ui.mutedText)}>
              不支持订阅的客户端可以使用下面的节点链接或二维码。
            </p>
          </div>
          <span className="rounded-[6px] border border-[#dfe7dc] bg-[#f8faf6] px-2 py-1 text-xs font-semibold text-[#526052]">
            {directLinksWithQr.length} 条
          </span>
        </div>

        {directLinksWithQr.length > 0 ? (
          <div className="mt-4 grid gap-3">
            {directLinksWithQr.map(({ index, link, qrDataUrl }) => (
              <div
                className={cn("grid gap-3 p-3 lg:grid-cols-[140px_1fr]", ui.panelMuted)}
                key={link}
              >
                <div className="rounded-[6px] border border-[#dfe7dc] bg-white p-2">
                  <Image
                    alt={`直连节点 ${index + 1} 二维码`}
                    className="aspect-square w-full rounded-[6px] border border-[#dfe7dc]"
                    height={124}
                    src={qrDataUrl}
                    unoptimized
                    width={124}
                  />
                  <p className="mt-2 text-center text-xs text-[#73806f]">节点 {index + 1}</p>
                </div>
                <div className="min-w-0">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-[#101713]">直连节点 {index + 1}</p>
                    <div className="flex flex-wrap gap-2">
                      <CopyButton value={link} label="复制节点" />
                      <DownloadQrButton
                        dataUrl={qrDataUrl}
                        filename={`flowpass-order-${order.id}-direct-${index + 1}-qr.png`}
                      />
                    </div>
                  </div>
                  <code className="block min-w-0 overflow-x-auto rounded-[6px] bg-white px-3 py-2 font-mono text-xs text-[#101713]">
                    {link}
                  </code>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={cn("mt-4 rounded-[6px] border border-dashed border-[#cfd9cf] bg-[#f8faf7] px-5 py-6 text-sm", ui.mutedText)}>
            当前订单还没有直连节点。订阅链接生成后，如果 3x-ui 返回 subLinks，这里会展示对应二维码。
          </div>
        )}
      </section>
    </>
  );
}
