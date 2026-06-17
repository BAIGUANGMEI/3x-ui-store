import {
  ArrowRight,
  Check,
  Gauge,
  Network,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { hasStoreRuntimeConfig } from "@/lib/env";
import { formatPlanPrice, listActivePlans } from "@/lib/plans";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

type DashboardPlansPageProps = {
  searchParams: Promise<{
    checkout?: string;
    error?: string;
  }>;
};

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
    <div className="rounded-[6px] border border-[#f5d778] bg-[#fff9db] px-4 py-3 text-sm text-[#4b3a04]">
      当前是预览模式，还差 {missing.join("、")}。补齐后即可接入真实支付与自动开通。
    </div>
  );
}

function Notice({ checkout, error }: { checkout?: string; error?: string }) {
  if (error) {
    return (
      <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
        {error}
      </div>
    );
  }

  if (checkout === "cancelled") {
    return (
      <div className="rounded-[6px] border border-[#f5d778] bg-[#fff9db] px-4 py-3 text-sm text-[#4b3a04]">
        支付已取消，你可以随时重新选择套餐。
      </div>
    );
  }

  return null;
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Network;
  label: string;
  value: string | number;
}) {
  return (
    <div className={cn("p-4", ui.panel)}>
      <Icon className="text-[#237a3d]" size={18} />
      <p className={cn("mt-3 text-sm", ui.mutedText)}>{label}</p>
      <p className="mt-1 text-lg font-semibold">{value}</p>
    </div>
  );
}

export default async function DashboardPlansPage({ searchParams }: DashboardPlansPageProps) {
  const params = await searchParams;
  const plans = listActivePlans();
  const recommendedIndex = plans.length > 1 ? 1 : 0;

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8e2d4] pb-5">
        <div>
          <p className={ui.eyebrow}>Pricing</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight">
            <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#101713] text-[#78f29a]">
              <ShoppingBag size={19} />
            </span>
            购买套餐
          </h1>
          <p className={cn("mt-2 text-sm leading-6", ui.mutedText)}>
            选择流量、有效期和在线 IP 数，付款完成后系统会自动创建 3x-ui 订阅。
          </p>
        </div>
      </header>

      <div className="mt-5 space-y-3">
        <SetupNotice />
        <Notice checkout={params.checkout} error={params.error} />
      </div>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        <StatCard icon={Network} label="当前可售" value={plans.length} />
        <StatCard icon={ShieldCheck} label="支付方式" value="Stripe Checkout" />
        <StatCard icon={Gauge} label="交付方式" value="自动开通订阅" />
      </section>

      <section className="mt-6">
        {plans.length === 0 ? (
          <div className="rounded-[6px] border border-dashed border-[#cfd9cf] bg-white px-6 py-12 text-center">
            <ShoppingBag className="mx-auto text-[#526052]" size={28} />
            <h2 className="mt-4 text-xl font-semibold">暂无可购买套餐</h2>
            <p className={cn("mt-2 text-sm", ui.mutedText)}>
              管理员启用套餐后，这里会显示购买选项。
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-3">
            {plans.map((plan, index) => (
              <article
                className={cn(
                  "flex min-h-[410px] flex-col p-5",
                  ui.panel,
                  index === recommendedIndex && "border-[#78f29a] shadow-[0_18px_60px_rgba(26,90,46,0.12)]",
                )}
                key={plan.id}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-[#101713]">{plan.name}</h2>
                    <p className={cn("mt-2 min-h-12 text-sm leading-6", ui.mutedText)}>
                      {plan.description}
                    </p>
                  </div>
                  {index === recommendedIndex ? (
                    <span className="rounded-[6px] border border-[#78f29a]/70 bg-[#eaffef] px-2 py-1 text-xs font-semibold text-[#17612f]">
                      推荐
                    </span>
                  ) : null}
                </div>

                <p className={cn("mt-5 text-3xl font-semibold text-[#101713]", ui.mono)}>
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

                <ul className="mt-6 space-y-3 text-sm text-[#2d372f]">
                  {plan.features.map((feature) => (
                    <li className="flex gap-2" key={feature}>
                      <Check size={16} className="mt-0.5 shrink-0 text-[#237a3d]" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <form action="/api/checkout" method="post">
                    <input name="planId" type="hidden" value={plan.id} />
                    <button className={cn(ui.primaryButton, "h-11 w-full")}>
                      购买套餐
                      <ArrowRight size={16} />
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
