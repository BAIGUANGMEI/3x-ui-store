export function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getAppUrl(requestUrl?: string): string {
  if (process.env.NEXT_PUBLIC_APP_URL) {
    return process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, "");
  }

  if (requestUrl) {
    return new URL(requestUrl).origin;
  }

  return "http://localhost:3000";
}

export function hasStoreRuntimeConfig() {
  return {
    auth: Boolean(process.env.AUTH_SECRET),
    stripe: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET),
    xui: Boolean(
      process.env.THREEXUI_BASE_URL &&
        process.env.THREEXUI_API_TOKEN &&
        process.env.THREEXUI_INBOUND_IDS,
    ),
  };
}
