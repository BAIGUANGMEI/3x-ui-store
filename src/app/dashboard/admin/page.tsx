import {
  BadgeCheck,
  CircleDollarSign,
  Network,
  Plus,
  Save,
  SlidersHorizontal,
} from "lucide-react";
import { requireAdminUser } from "@/lib/auth";
import {
  formatPlanPrice,
  listAllPlans,
  supportedCurrencies,
  type AdminStorePlan,
} from "@/lib/plans";
import { savePlanAction } from "@/app/admin/actions";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

type DashboardAdminPageProps = {
  searchParams: Promise<{
    error?: string;
    saved?: string;
  }>;
};

function TextInput({
  label,
  name,
  defaultValue,
  type = "text",
  min,
  placeholder,
  required = true,
  step,
}: {
  label: string;
  name: string;
  defaultValue?: number | string;
  type?: "number" | "text";
  min?: number;
  placeholder?: string;
  required?: boolean;
  step?: string;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="font-medium text-[#2b352d]">{label}</span>
      <input
        className={cn("h-10", ui.field)}
        defaultValue={defaultValue}
        min={min}
        name={name}
        placeholder={placeholder}
        required={required}
        step={step}
        type={type}
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue,
  rows = 3,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
}) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="font-medium text-[#2b352d]">{label}</span>
      <textarea
        className={cn("py-2 leading-6", ui.field)}
        defaultValue={defaultValue}
        name={name}
        required
        rows={rows}
      />
    </label>
  );
}

function CurrencySelect({ defaultValue }: { defaultValue?: string }) {
  return (
    <label className="grid gap-2 text-sm">
      <span className="font-medium text-[#2b352d]">币种</span>
      <select
        className={cn("h-10 font-medium uppercase", ui.field)}
        defaultValue={defaultValue || "usd"}
        name="currency"
      >
        {supportedCurrencies.map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </select>
    </label>
  );
}

function PlanIdField({ plan }: { plan?: AdminStorePlan }) {
  if (plan) {
    return (
      <div className="grid gap-2 text-sm">
        <span className="font-medium text-[#2b352d]">套餐 ID</span>
        <input name="id" type="hidden" value={plan.id} />
        <code className="flex h-10 items-center rounded-[6px] border border-[#dfe7dc] bg-[#f8faf6] px-3 font-mono text-sm text-[#526052]">
          {plan.id}
        </code>
      </div>
    );
  }

  return <TextInput label="套餐 ID" name="id" placeholder="team-300" />;
}

function PlanForm({ plan }: { plan?: AdminStorePlan }) {
  const isNew = !plan;
  const price = plan ? (plan.priceCents / 100).toFixed(2) : "12.00";
  const features = plan
    ? plan.features.join("\n")
    : "100GB 总流量\n30 天有效期\n最多 3 个在线 IP";

  return (
    <form
      action={savePlanAction}
      className={cn("p-5", ui.panel)}
    >
      <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-[#101713]">
              {isNew ? "新增套餐" : plan.name}
            </h2>
            {plan ? (
              <span
                className={`rounded-md px-2 py-1 text-xs font-semibold ${
                  plan.isActive
                    ? "border border-[#b8f8c7] bg-[#ecfff0] text-[#17612f]"
                    : "border border-[#dfe7dc] bg-[#f8faf6] text-[#526052]"
                }`}
              >
                {plan.isActive ? "前台可购买" : "已隐藏"}
              </span>
            ) : null}
          </div>
          {plan ? (
            <p className={cn("mt-1 text-sm", ui.mutedText)}>
              {formatPlanPrice(plan)} · {plan.trafficGb}GB · {plan.days} 天 · {plan.limitIp} IP
            </p>
          ) : (
            <p className={cn("mt-1 text-sm", ui.mutedText)}>保存后会立即进入套餐列表。</p>
          )}
        </div>
        <button className={cn(ui.primaryButton, "h-10")}>
          {isNew ? <Plus size={16} /> : <Save size={16} />}
          {isNew ? "创建套餐" : "保存"}
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <PlanIdField plan={plan} />
        <TextInput label="套餐名称" name="name" defaultValue={plan?.name || "Team 300G"} />
        <TextInput label="价格" name="price" defaultValue={price} min={0.01} step="0.01" type="number" />
        <CurrencySelect defaultValue={plan?.currency} />
        <TextInput label="流量 GB" name="trafficGb" defaultValue={plan?.trafficGb || 100} min={1} type="number" />
        <TextInput label="有效天数" name="days" defaultValue={plan?.days || 30} min={1} type="number" />
        <TextInput label="在线 IP 数" name="limitIp" defaultValue={plan?.limitIp || 3} min={1} type="number" />
        <TextInput label="排序" name="sortOrder" defaultValue={plan?.sortOrder ?? 40} type="number" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <TextArea
          label="套餐描述"
          name="description"
          defaultValue={plan?.description || "适合多设备日常使用的稳定流量包。"}
          rows={3}
        />
        <TextArea
          label="套餐内容"
          name="features"
          defaultValue={features}
          rows={3}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
        <TextInput
          label="Inbound IDs"
          name="inboundIds"
          defaultValue={plan?.inboundIds.join(",") || ""}
          placeholder="1,2"
          required={false}
        />
        <label className="flex min-h-10 items-center gap-3 rounded-[6px] border border-[#dfe7dc] bg-[#f8faf6] px-3 text-sm font-medium text-[#2b352d]">
          <input
            className="h-4 w-4 accent-[#237a3d]"
            defaultChecked={plan?.isActive ?? true}
            name="isActive"
            type="checkbox"
          />
          前台启用
        </label>
      </div>
    </form>
  );
}

export default async function DashboardAdminPage({ searchParams }: DashboardAdminPageProps) {
  const [admin, params] = await Promise.all([requireAdminUser(), searchParams]);
  const plans = listAllPlans();

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[#d8e2d4] pb-5">
        <div>
          <p className={ui.eyebrow}>Admin</p>
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-semibold tracking-tight">
            <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#101713] text-[#78f29a]">
              <SlidersHorizontal size={19} />
            </span>
            后台管理
          </h1>
          <p className={cn("mt-2 text-sm", ui.mutedText)}>{admin.email}</p>
        </div>
      </header>

      <section className="mt-6 grid gap-3 md:grid-cols-3">
        <div className={cn("p-4", ui.panel)}>
          <Network className="text-[#237a3d]" size={18} />
          <p className={cn("mt-3 text-sm", ui.mutedText)}>套餐数量</p>
          <p className={cn("mt-1 text-2xl font-semibold", ui.mono)}>{plans.length}</p>
        </div>
        <div className={cn("p-4", ui.panel)}>
          <BadgeCheck className="text-[#237a3d]" size={18} />
          <p className={cn("mt-3 text-sm", ui.mutedText)}>前台启用</p>
          <p className={cn("mt-1 text-2xl font-semibold", ui.mono)}>
            {plans.filter((plan) => plan.isActive).length}
          </p>
        </div>
        <div className={cn("p-4", ui.panel)}>
          <CircleDollarSign className="text-[#237a3d]" size={18} />
          <p className={cn("mt-3 text-sm", ui.mutedText)}>价格来源</p>
          <p className="mt-1 text-lg font-semibold">数据库</p>
        </div>
      </section>

      <div className="mt-5 space-y-3">
        {params.saved ? (
          <div className="rounded-[6px] border border-[#b8f8c7] bg-[#ecfff0] px-4 py-3 text-sm text-[#17612f]">
            套餐已保存。
          </div>
        ) : null}
        {params.error ? (
          <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
            {params.error}
          </div>
        ) : null}
      </div>

      <section className="mt-6">
        <PlanForm />
      </section>

      <section className="mt-6 space-y-4">
        {plans.map((plan) => (
          <PlanForm key={plan.id} plan={plan} />
        ))}
      </section>
    </>
  );
}
