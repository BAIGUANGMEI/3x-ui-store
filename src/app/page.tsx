import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Gauge,
  LockKeyhole,
  QrCode,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  UserRound,
  Wifi,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { AppLogo } from "@/components/brand";
import { getCurrentUser, isAdminUser } from "@/lib/auth";
import { hasStoreRuntimeConfig } from "@/lib/env";
import { formatPlanPrice, listActivePlans } from "@/lib/plans";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

const trustItems = [
  { label: "Delivery", value: "分钟级交付" },
  { label: "Import", value: "订阅 + 直连二维码" },
  { label: "Panel", value: "3x-ui 自动开通" },
];

const pageSystem = [
  {
    icon: Wifi,
    label: "Landing",
    title: "前台转化页",
    body: "第一屏直接展示订阅商店价值，不再堆砌接口说明。",
  },
  {
    icon: CreditCard,
    label: "Pricing",
    title: "套餐购买栏目",
    body: "套餐价格、流量、有效期和在线 IP 从数据库读取。",
  },
  {
    icon: QrCode,
    label: "Subscription",
    title: "订阅详情栏目",
    body: "订阅二维码、直连节点二维码、复制和下载动作集中放置。",
  },
  {
    icon: Settings2,
    label: "Admin",
    title: "后台运营栏目",
    body: "管理员可以维护套餐价格、内容、状态和 inbound 分配。",
  },
];

const workflowSteps = [
  ["01", "选择套餐", "用户进入控制台购买栏目，按流量和使用强度选择。"],
  ["02", "Stripe 付款", "Checkout 负责支付流程，商店只接收付款结果。"],
  ["03", "自动开通", "Webhook 触发 3x-ui API，生成订阅与直连节点。"],
  ["04", "扫码使用", "用户在订阅详情中扫码、复制或下载二维码。"],
];

function SetupNotice() {
  const setup = hasStoreRuntimeConfig();
  const missing = [
    !setup.auth ? "AUTH_SECRET" : null,
    !setup.stripe ? "Stripe keys/webhook" : null,
    !setup.xui ? "3x-ui API config" : null,
  ].filter(Boolean);

  if (missing.length === 0) {
    return null;
  }

  return (
    <div className="border-b border-[#f5d778]/40 bg-[#f5d778] px-6 py-3 text-sm font-medium text-[#201804]">
      当前是预览模式，还差 {missing.join("、")}。补齐后即可接入真实支付与自动开通。
    </div>
  );
}

function MiniQr() {
  return (
    <div className="grid aspect-square grid-cols-5 gap-1 rounded-[6px] border border-white/10 bg-white p-2">
      {Array.from({ length: 25 }).map((_, index) => (
        <span
          className={cn(
            "rounded-[2px]",
            [0, 1, 2, 5, 7, 10, 11, 12, 18, 20, 21, 22, 24].includes(index)
              ? "bg-[#07100b]"
              : "bg-[#e6ece3]",
          )}
          key={index}
        />
      ))}
    </div>
  );
}

function HeroConsole() {
  return (
    <div className="relative">
      <div className="absolute inset-x-8 -top-4 h-12 rounded-full bg-[#78f29a]/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-[8px] border border-white/12 bg-[#0b1012] shadow-[0_32px_90px_rgba(0,0,0,0.36)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-4 py-3">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#334039]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#334039]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#78f29a]" />
          </div>
          <span className="rounded-[6px] border border-[#78f29a]/30 bg-[#78f29a]/10 px-2 py-1 text-xs font-semibold text-[#9bffb4]">
            Live subscription
          </span>
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-[1fr_150px]">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Zap size={16} className="text-[#78f29a]" />
              Standard 150G
            </div>
            <p className="mt-2 text-sm leading-6 text-zinc-400">
              一个订单生成订阅入口、直连节点和可同步的流量状态。
            </p>
            <div className="mt-5 h-2 rounded-full bg-white/10">
              <div className="h-2 w-[38%] rounded-full bg-[#78f29a]" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
              {[
                ["剩余", "92G"],
                ["在线", "4 IP"],
                ["有效期", "27d"],
              ].map(([label, value]) => (
                <div className="rounded-[6px] border border-white/10 bg-white/[0.04] p-3" key={label}>
                  <p className="text-xs text-zinc-500">{label}</p>
                  <p className="mt-1 font-mono font-semibold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-[6px] border border-white/10 bg-white/[0.04] p-3">
            <MiniQr />
            <p className="mt-3 text-center text-xs font-medium text-zinc-400">扫码导入订阅</p>
          </div>
        </div>

        <div className="grid gap-2 border-t border-white/10 bg-white/[0.02] p-4 sm:grid-cols-3">
          {["Stripe paid", "3x-ui fulfilled", "QR ready"].map((item) => (
            <div className="flex items-center gap-2 rounded-[6px] border border-white/10 px-3 py-2 text-xs font-medium text-zinc-300" key={item}>
              <CheckCircle2 size={14} className="text-[#78f29a]" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PlanPreview() {
  const plans = listActivePlans().slice(0, 3);

  return (
    <section className="border-y border-[#dfe7dc] bg-white px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className={ui.eyebrow}>Pricing</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#101713] md:text-4xl">
              套餐卡片就是控制台里的购买体验
            </h2>
            <p className={cn("mt-3 max-w-2xl text-sm leading-6", ui.mutedText)}>
              价格和套餐内容都从后台数据库读取，前台只负责把选择过程做得清晰、可靠。
            </p>
          </div>
          <Link className={cn(ui.secondaryButton, "h-11")} href="/dashboard/plans">
            <ShoppingBag size={16} />
            查看全部套餐
          </Link>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <article
              className={cn(
                "flex min-h-[320px] flex-col p-5",
                ui.panel,
                index === 1 && "border-[#78f29a] shadow-[0_18px_60px_rgba(26,90,46,0.12)]",
              )}
              key={plan.id}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xl font-semibold text-[#101713]">{plan.name}</h3>
                  <p className={cn("mt-2 min-h-12 text-sm leading-6", ui.mutedText)}>
                    {plan.description}
                  </p>
                </div>
                {index === 1 ? (
                  <span className="rounded-[6px] border border-[#78f29a]/70 bg-[#eaffef] px-2 py-1 text-xs font-semibold text-[#17612f]">
                    推荐
                  </span>
                ) : null}
              </div>
              <p className="mt-5 font-mono text-3xl font-semibold text-[#101713]">
                {formatPlanPrice(plan)}
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-sm">
                {[
                  ["流量", `${plan.trafficGb}G`],
                  ["周期", `${plan.days}d`],
                  ["IP", String(plan.limitIp)],
                ].map(([label, value]) => (
                  <div className={cn("p-3", ui.panelMuted)} key={label}>
                    <p className="text-xs text-[#73806f]">{label}</p>
                    <p className="mt-1 font-mono font-semibold text-[#101713]">{value}</p>
                  </div>
                ))}
              </div>
              <Link className={cn(ui.primaryButton, "mt-auto h-11")} href="/dashboard/plans">
                选择套餐
                <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function Home() {
  const user = await getCurrentUser();

  return (
    <main className="min-h-screen bg-[#f4f7f1] text-[#101713]">
      <SetupNotice />

      <div className="bg-[#070b0d] text-white">
        <header className="border-b border-white/10 px-6 py-4">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
            <AppLogo inverted />
            <nav className="flex items-center gap-2 text-sm">
              {user ? (
                <>
                  {isAdminUser(user) ? (
                    <Link className={cn(ui.ghostDarkButton, "h-10")} href="/dashboard/admin">
                      <Settings2 size={16} />
                      后台
                    </Link>
                  ) : null}
                  <Link className={cn(ui.ghostDarkButton, "h-10")} href="/dashboard">
                    <Gauge size={16} />
                    控制台
                  </Link>
                  <form action="/api/auth/logout" method="post">
                    <button className={cn(ui.primaryButton, "h-10")}>退出</button>
                  </form>
                </>
              ) : (
                <Link className={cn(ui.primaryButton, "h-10")} href="/auth">
                  <UserRound size={16} />
                  登录 / 注册
                </Link>
              )}
            </nav>
          </div>
        </header>

        <section className="px-6 py-14 md:py-20">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <p className="mb-5 inline-flex items-center gap-2 rounded-[6px] border border-[#78f29a]/30 bg-[#78f29a]/10 px-3 py-2 text-sm font-semibold text-[#b8ffc8]">
                <Wifi size={16} />
                Stripe powered 3x-ui reseller store
              </p>
              <h1 className="max-w-4xl text-5xl font-semibold tracking-normal text-white md:text-7xl">
                把 3x-ui 变成可售卖的订阅商店
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-zinc-400 md:text-lg">
                用户注册、购买流量套餐、付款后自动生成订阅链接。二维码、直连节点、用量和到期状态都在一个控制台里完成。
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link className={cn(ui.primaryButton, "h-12 px-5")} href="/dashboard/plans">
                  {user ? "购买套餐" : "查看套餐"}
                  <ArrowRight size={16} />
                </Link>
                <Link className={cn(ui.ghostDarkButton, "h-12 px-5")} href="/dashboard/subscriptions">
                  <QrCode size={16} />
                  查看订阅二维码
                </Link>
              </div>
              <div className="mt-10 grid gap-3 sm:grid-cols-3">
                {trustItems.map((item) => (
                  <div className={cn("p-4", ui.darkPanel)} key={item.label}>
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#78f29a]">
                      {item.label}
                    </p>
                    <p className="mt-2 font-semibold text-white">{item.value}</p>
                  </div>
                ))}
              </div>
            </div>
            <HeroConsole />
          </div>
        </section>
      </div>

      <section className="px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={ui.eyebrow}>Page system</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                Landing、Pricing、订阅和后台保持一套语言
              </h2>
            </div>
            <span className="rounded-[6px] border border-[#dfe7dc] bg-white px-3 py-2 text-sm font-medium text-[#526052]">
              Inspired by SaaSpo style filters
            </span>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {pageSystem.map((item) => {
              const Icon = item.icon;

              return (
                <article className={cn("p-5", ui.panel)} key={item.title}>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="rounded-[6px] border border-[#dfe7dc] bg-[#f8faf6] px-2 py-1 text-xs font-semibold text-[#526052]">
                      {item.label}
                    </span>
                    <Icon size={18} className="text-[#237a3d]" />
                  </div>
                  <h3 className="text-lg font-semibold">{item.title}</h3>
                  <p className={cn("mt-2 text-sm leading-6", ui.mutedText)}>{item.body}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#ecf2e8] px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-[0.75fr_1.25fr] md:items-start">
          <div>
            <p className={ui.eyebrow}>How it works</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-[#101713]">
              从付款到扫码，路径短一点
            </h2>
            <p className={cn("mt-3 text-sm leading-6", ui.mutedText)}>
              支付、开通、订阅展示都保留在一个清晰的产品流程里，用户不需要理解 3x-ui 后台。
            </p>
          </div>
          <div className="grid gap-3">
            {workflowSteps.map(([step, title, body]) => (
              <div className={cn("grid gap-4 p-4 sm:grid-cols-[64px_1fr]", ui.panel)} key={step}>
                <span className="font-mono text-2xl font-semibold text-[#237a3d]">{step}</span>
                <div>
                  <h3 className="font-semibold text-[#101713]">{title}</h3>
                  <p className={cn("mt-1 text-sm", ui.mutedText)}>{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PlanPreview />

      <section className="bg-[#070b0d] px-6 py-12 text-white">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-4">
          {[
            [BadgeCheck, "自动交付", "付款成功后进入开通流程"],
            [QrCode, "二维码订阅", "订阅与直连节点都可扫码"],
            [ShieldCheck, "Token 对接", "后台通过 3x-ui API token 管理"],
            [LockKeyhole, "状态可查", "订单、流量、到期时间集中展示"],
          ].map(([Icon, title, body]) => {
            const TileIcon = Icon as typeof BadgeCheck;

            return (
              <div className={cn("p-4", ui.darkPanel)} key={String(title)}>
                <TileIcon size={18} className="text-[#78f29a]" />
                <h3 className="mt-3 font-semibold">{title as string}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{body as string}</p>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
