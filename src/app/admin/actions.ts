"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/auth";
import { supportedCurrencies, upsertPlan, type PlanCurrency, type PlanUpsertInput } from "@/lib/plans";

const PLAN_ID_PATTERN = /^[a-z0-9][a-z0-9_-]{1,63}$/;

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

function redirectWithError(message: string): never {
  redirect(`/dashboard/admin?error=${encodeURIComponent(message)}`);
}

function parsePositiveInteger(formData: FormData, name: string, label: string): number {
  const value = Number(field(formData, name));

  if (!Number.isInteger(value) || value <= 0) {
    redirectWithError(`${label} 必须是大于 0 的整数。`);
  }

  return value;
}

function parsePriceCents(formData: FormData): number {
  const price = Number(field(formData, "price"));

  if (!Number.isFinite(price) || price <= 0) {
    redirectWithError("价格必须大于 0。");
  }

  return Math.round(price * 100);
}

function parseCurrency(formData: FormData): PlanCurrency {
  const currency = field(formData, "currency").toLowerCase();

  if (!supportedCurrencies.includes(currency as PlanCurrency)) {
    redirectWithError("币种不支持。");
  }

  return currency as PlanCurrency;
}

function parseInboundIds(formData: FormData): number[] {
  const raw = field(formData, "inboundIds");

  if (!raw) {
    return [];
  }

  const ids = raw
    .split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isInteger(value) && value > 0);

  if (ids.length === 0) {
    redirectWithError("Inbound IDs 需要填写数字，例如 1,2,3。");
  }

  return Array.from(new Set(ids));
}

function parseFeatures(formData: FormData): string[] {
  const features = field(formData, "features")
    .split("\n")
    .map((feature) => feature.trim())
    .filter(Boolean);

  if (features.length === 0) {
    redirectWithError("至少需要填写一条套餐内容。");
  }

  return features;
}

export async function savePlanAction(formData: FormData) {
  await requireAdminUser();

  const id = field(formData, "id").toLowerCase();
  const name = field(formData, "name");
  const description = field(formData, "description");

  if (!PLAN_ID_PATTERN.test(id)) {
    redirectWithError("套餐 ID 只能使用小写字母、数字、下划线或短横线，长度 2-64。");
  }

  if (!name) {
    redirectWithError("套餐名称不能为空。");
  }

  if (!description) {
    redirectWithError("套餐描述不能为空。");
  }

  const plan: PlanUpsertInput = {
    id,
    name,
    description,
    trafficGb: parsePositiveInteger(formData, "trafficGb", "流量"),
    days: parsePositiveInteger(formData, "days", "有效期"),
    priceCents: parsePriceCents(formData),
    currency: parseCurrency(formData),
    limitIp: parsePositiveInteger(formData, "limitIp", "IP 数"),
    inboundIds: parseInboundIds(formData),
    features: parseFeatures(formData),
    isActive: formData.get("isActive") === "on",
    sortOrder: Number(field(formData, "sortOrder") || 0),
  };

  if (!Number.isInteger(plan.sortOrder)) {
    redirectWithError("排序必须是整数。");
  }

  upsertPlan(plan);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/dashboard/admin");
  revalidatePath("/dashboard/plans");

  redirect("/dashboard/admin?saved=1");
}
