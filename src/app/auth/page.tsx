import { LogIn, UserPlus } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppLogo } from "@/components/brand";
import { getCurrentUser } from "@/lib/auth";
import { cn, ui } from "@/lib/ui";

export const dynamic = "force-dynamic";

type AuthProps = {
  searchParams: Promise<{
    mode?: string;
    error?: string;
  }>;
};

function AuthField({
  label,
  name,
  type,
  minLength,
}: {
  label: string;
  name: string;
  type: "email" | "password";
  minLength?: number;
}) {
  return (
    <label className="block text-sm font-medium text-[#2b352d]">
      {label}
      <input
        className={cn("mt-2 h-11 w-full", ui.field)}
        minLength={minLength}
        name={name}
        required
        type={type}
      />
    </label>
  );
}

export default async function AuthPage({ searchParams }: AuthProps) {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#070b0d] px-6 py-6 text-white">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between gap-4">
          <AppLogo inverted />
          <Link className={cn(ui.ghostDarkButton, "h-10")} href="/">
            返回首页
          </Link>
        </header>

        <section className="grid min-h-[calc(100vh-92px)] gap-8 py-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-[6px] border border-[#78f29a]/30 bg-[#78f29a]/10 px-3 py-2 text-sm font-semibold text-[#b8ffc8]">
              Secure access
            </p>
            <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">
              登录后进入你的订阅控制台
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-zinc-400">
              购买套餐、查看订阅二维码、同步流量和重试开通都需要绑定到你的账号。
            </p>
            <div className="mt-8 grid gap-3 text-sm sm:grid-cols-3">
              {["Stripe Checkout", "3x-ui provisioning", "QR subscriptions"].map((item) => (
                <div className={cn("p-3", ui.darkPanel)} key={item}>
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <section className="rounded-[8px] border border-white/10 bg-white p-6 text-[#101713] shadow-[0_30px_90px_rgba(0,0,0,0.28)]">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#101713] text-[#78f29a]">
                  <LogIn size={18} />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold">登录</h2>
                  <p className={cn("text-sm", ui.mutedText)}>继续购买或查看订阅。</p>
                </div>
              </div>
              {params.mode === "login" && params.error ? (
                <div className="mb-4 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                  {params.error}
                </div>
              ) : null}
              <form action="/api/auth/login" className="space-y-4" method="post">
                <AuthField label="邮箱" name="email" type="email" />
                <AuthField label="密码" minLength={8} name="password" type="password" />
                <button className={cn(ui.primaryButton, "h-11 w-full")}>
                  <LogIn size={16} />
                  登录
                </button>
              </form>
            </section>

            <section className="rounded-[8px] border border-[#78f29a]/40 bg-[#f7fff8] p-6 text-[#101713] shadow-[0_30px_90px_rgba(0,0,0,0.28)]">
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-[6px] bg-[#78f29a] text-[#06100b]">
                  <UserPlus size={18} />
                </span>
                <div>
                  <h2 className="text-2xl font-semibold">注册</h2>
                  <p className={cn("text-sm", ui.mutedText)}>创建账号后即可进入 Stripe Checkout。</p>
                </div>
              </div>
              {params.mode === "register" && params.error ? (
                <div className="mb-4 rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
                  {params.error}
                </div>
              ) : null}
              <form action="/api/auth/register" className="space-y-4" method="post">
                <AuthField label="邮箱" name="email" type="email" />
                <AuthField label="密码" minLength={8} name="password" type="password" />
                <button className={cn(ui.primaryButton, "h-11 w-full")}>
                  <UserPlus size={16} />
                  注册并进入
                </button>
              </form>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
