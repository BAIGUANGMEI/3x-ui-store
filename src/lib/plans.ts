import { getDb } from "@/lib/db";

export const supportedCurrencies = ["usd", "hkd", "eur", "gbp"] as const;

export type PlanCurrency = (typeof supportedCurrencies)[number];

export type StorePlan = {
  id: string;
  name: string;
  description: string;
  trafficGb: number;
  days: number;
  priceCents: number;
  currency: PlanCurrency;
  limitIp: number;
  inboundIds?: number[];
  features: string[];
};

export type AdminStorePlan = StorePlan & {
  inboundIds: number[];
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

type PlanRow = {
  id: string;
  name: string;
  description: string;
  trafficGb: number;
  days: number;
  priceCents: number;
  currency: string;
  limitIp: number;
  inboundIdsJson: string | null;
  featuresJson: string;
  isActive: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type PlanUpsertInput = Omit<AdminStorePlan, "createdAt" | "updatedAt">;

const defaultPlans: PlanUpsertInput[] = [
  {
    id: "starter-50",
    name: "Starter 50G",
    description: "适合轻量浏览、聊天和临时备用线路。",
    trafficGb: 50,
    days: 30,
    priceCents: 499,
    currency: "usd",
    limitIp: 2,
    inboundIds: [],
    features: ["50GB 总流量", "30 天有效期", "最多 2 个在线 IP"],
    isActive: true,
    sortOrder: 10,
  },
  {
    id: "standard-150",
    name: "Standard 150G",
    description: "适合日常多设备使用，流量余量更舒服。",
    trafficGb: 150,
    days: 30,
    priceCents: 999,
    currency: "usd",
    limitIp: 4,
    inboundIds: [],
    features: ["150GB 总流量", "30 天有效期", "最多 4 个在线 IP"],
    isActive: true,
    sortOrder: 20,
  },
  {
    id: "pro-500",
    name: "Pro 500G",
    description: "适合团队、重度使用或高峰期保底。",
    trafficGb: 500,
    days: 30,
    priceCents: 2499,
    currency: "usd",
    limitIp: 8,
    inboundIds: [],
    features: ["500GB 总流量", "30 天有效期", "最多 8 个在线 IP"],
    isActive: true,
    sortOrder: 30,
  },
];

let seedChecked = false;

function nowIso() {
  return new Date().toISOString();
}

function parseJsonArray(value: string | null): unknown[] {
  if (!value) {
    return [];
  }

  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseFeatures(value: string): string[] {
  return parseJsonArray(value)
    .filter((feature): feature is string => typeof feature === "string")
    .map((feature) => feature.trim())
    .filter(Boolean);
}

function parseInboundIds(value: string | null): number[] {
  return parseJsonArray(value)
    .map((id) => Number(id))
    .filter((id) => Number.isInteger(id) && id > 0);
}

function normalizeCurrency(value: string): PlanCurrency {
  return supportedCurrencies.includes(value as PlanCurrency) ? (value as PlanCurrency) : "usd";
}

function planFromRow(row: unknown): AdminStorePlan {
  const plan = row as PlanRow;

  return {
    id: plan.id,
    name: plan.name,
    description: plan.description,
    trafficGb: Number(plan.trafficGb),
    days: Number(plan.days),
    priceCents: Number(plan.priceCents),
    currency: normalizeCurrency(plan.currency),
    limitIp: Number(plan.limitIp),
    inboundIds: parseInboundIds(plan.inboundIdsJson),
    features: parseFeatures(plan.featuresJson),
    isActive: Boolean(plan.isActive),
    sortOrder: Number(plan.sortOrder),
    createdAt: plan.createdAt,
    updatedAt: plan.updatedAt,
  };
}

function insertOrUpdatePlan(plan: PlanUpsertInput, createdAt: string, updatedAt: string): void {
  getDb()
    .prepare(
      `INSERT INTO plans (
        id, name, description, trafficGb, days, priceCents, currency, limitIp,
        inboundIdsJson, featuresJson, isActive, sortOrder, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        name = excluded.name,
        description = excluded.description,
        trafficGb = excluded.trafficGb,
        days = excluded.days,
        priceCents = excluded.priceCents,
        currency = excluded.currency,
        limitIp = excluded.limitIp,
        inboundIdsJson = excluded.inboundIdsJson,
        featuresJson = excluded.featuresJson,
        isActive = excluded.isActive,
        sortOrder = excluded.sortOrder,
        updatedAt = excluded.updatedAt`,
    )
    .run(
      plan.id,
      plan.name,
      plan.description,
      plan.trafficGb,
      plan.days,
      plan.priceCents,
      plan.currency,
      plan.limitIp,
      plan.inboundIds.length > 0 ? JSON.stringify(plan.inboundIds) : null,
      JSON.stringify(plan.features),
      plan.isActive ? 1 : 0,
      plan.sortOrder,
      createdAt,
      updatedAt,
    );
}

function ensureSeedPlans(): void {
  if (seedChecked) {
    return;
  }

  const countRow = getDb().prepare("SELECT COUNT(*) AS count FROM plans").get() as {
    count: number;
  };

  if (Number(countRow.count) === 0) {
    const createdAt = nowIso();
    for (const plan of defaultPlans) {
      insertOrUpdatePlan(plan, createdAt, createdAt);
    }
  }

  seedChecked = true;
}

export function listActivePlans(): StorePlan[] {
  ensureSeedPlans();

  return getDb()
    .prepare(
      `SELECT * FROM plans
       WHERE isActive = 1
       ORDER BY sortOrder ASC, priceCents ASC, name ASC`,
    )
    .all()
    .map(planFromRow);
}

export function listAllPlans(): AdminStorePlan[] {
  ensureSeedPlans();

  return getDb()
    .prepare("SELECT * FROM plans ORDER BY sortOrder ASC, priceCents ASC, name ASC")
    .all()
    .map(planFromRow);
}

export function getPlan(planId: string): StorePlan | undefined {
  ensureSeedPlans();

  const row = getDb()
    .prepare("SELECT * FROM plans WHERE id = ? AND isActive = 1")
    .get(planId);

  return row ? planFromRow(row) : undefined;
}

export function getAdminPlan(planId: string): AdminStorePlan | undefined {
  ensureSeedPlans();

  const row = getDb().prepare("SELECT * FROM plans WHERE id = ?").get(planId);
  return row ? planFromRow(row) : undefined;
}

export function upsertPlan(plan: PlanUpsertInput): void {
  ensureSeedPlans();

  const updatedAt = nowIso();
  const existing = getAdminPlan(plan.id);
  insertOrUpdatePlan(plan, existing?.createdAt || updatedAt, updatedAt);
}

export function planTrafficBytes(plan: Pick<StorePlan, "trafficGb">): number {
  return plan.trafficGb * 1024 * 1024 * 1024;
}

export function formatPlanPrice(plan: Pick<StorePlan, "currency" | "priceCents">): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: plan.currency.toUpperCase(),
  }).format(plan.priceCents / 100);
}
