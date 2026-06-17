import { randomInt } from "node:crypto";
import { requireEnv } from "@/lib/env";

type XuiEnvelope<T> = {
  success: boolean;
  msg?: string;
  obj?: T;
};

export type XuiClientTraffic = {
  up: number;
  down: number;
  total: number;
  expiryTime: number;
};

function baseUrl(): string {
  return requireEnv("THREEXUI_BASE_URL").replace(/\/$/, "");
}

function inboundIds(): number[] {
  const ids = requireEnv("THREEXUI_INBOUND_IDS")
    .split(",")
    .map((id) => Number(id.trim()))
    .filter(Number.isInteger);

  if (ids.length === 0) {
    throw new Error("THREEXUI_INBOUND_IDS must contain at least one inbound id.");
  }

  return ids;
}

function apiToken(): string {
  return requireEnv("THREEXUI_API_TOKEN");
}

async function xuiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl()}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${apiToken()}`,
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });

  const text = await response.text();
  let payload: XuiEnvelope<T>;

  try {
    payload = JSON.parse(text) as XuiEnvelope<T>;
  } catch {
    throw new Error(`3x-ui returned a non-JSON response (${response.status}).`);
  }

  if (!response.ok || !payload.success) {
    throw new Error(payload.msg || `3x-ui request failed (${response.status}).`);
  }

  return payload.obj as T;
}

export function randomSubId(length = 18): string {
  const alphabet = "abcdefghijklmnopqrstuvwxyz0123456789";
  let value = "";

  for (let index = 0; index < length; index += 1) {
    value += alphabet[randomInt(alphabet.length)];
  }

  return value;
}

export function buildSubscriptionUrl(subId: string): string {
  const subscriptionBase = (process.env.THREEXUI_SUBSCRIPTION_BASE_URL || baseUrl()).replace(/\/$/, "");
  const subPath = process.env.THREEXUI_SUB_PATH || "/sub/";
  const normalizedPath = subPath.startsWith("/") ? subPath : `/${subPath}`;

  return `${subscriptionBase}${normalizedPath.endsWith("/") ? normalizedPath : `${normalizedPath}/`}${subId}`;
}

export async function createXuiClient(input: {
  email: string;
  subId: string;
  trafficBytes: number;
  expiresAt: number;
  limitIp: number;
  inboundIds?: number[];
  comment: string;
}): Promise<void> {
  const selectedInboundIds = input.inboundIds?.length ? input.inboundIds : inboundIds();

  await xuiRequest("/panel/api/clients/add", {
    method: "POST",
    body: JSON.stringify({
      client: {
        email: input.email,
        enable: true,
        expiryTime: input.expiresAt,
        totalGB: input.trafficBytes,
        limitIp: input.limitIp,
        reset: 0,
        security: "auto",
        subId: input.subId,
        tgId: 0,
        comment: input.comment,
        group: "store",
      },
      inboundIds: selectedInboundIds,
    }),
  });
}

export async function getXuiSubLinks(subId: string): Promise<string[]> {
  const links = await xuiRequest<unknown>(`/panel/api/clients/subLinks/${encodeURIComponent(subId)}`);
  return Array.isArray(links) ? links.filter((link): link is string => typeof link === "string") : [];
}

export async function getXuiClientTraffic(email: string): Promise<XuiClientTraffic> {
  const traffic = await xuiRequest<XuiClientTraffic>(
    `/panel/api/clients/traffic/${encodeURIComponent(email)}`,
  );

  return {
    up: Number(traffic.up || 0),
    down: Number(traffic.down || 0),
    total: Number(traffic.total || 0),
    expiryTime: Number(traffic.expiryTime || 0),
  };
}
