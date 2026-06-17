"use client";

import {
  CreditCard,
  Home,
  LayoutDashboard,
  LogOut,
  QrCode,
  Settings2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppLogo } from "@/components/brand";
import { cn, ui } from "@/lib/ui";

type DashboardSidebarProps = {
  email: string;
  isAdmin: boolean;
};

const primaryItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "概览", exact: true },
  { href: "/dashboard/plans", icon: CreditCard, label: "购买套餐" },
  { href: "/dashboard/subscriptions", icon: QrCode, label: "我的订阅" },
];

export function DashboardSidebar({ email, isAdmin }: DashboardSidebarProps) {
  const pathname = usePathname();
  const items = isAdmin
    ? [...primaryItems, { href: "/dashboard/admin", icon: Settings2, label: "后台管理" }]
    : primaryItems;

  return (
    <aside className="border-b border-white/10 bg-[#070b0d] text-white md:sticky md:top-0 md:h-screen md:border-b-0 md:border-r">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-4 md:block md:px-5">
          <AppLogo inverted />
          <Link
            className={cn(ui.ghostDarkButton, "h-9 md:mt-5 md:w-full")}
            href="/"
          >
            <Home size={15} />
            首页
          </Link>
        </div>

        <nav className="flex gap-2 overflow-x-auto px-4 py-3 md:flex-1 md:flex-col md:overflow-visible md:px-3">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);

            return (
              <Link
                className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium transition md:w-full ${
                  active
                    ? "bg-[#78f29a] text-[#06100b]"
                    : "text-zinc-400 hover:bg-white/[0.06] hover:text-white"
                }`}
                href={item.href}
                key={item.href}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden border-t border-white/10 p-4 md:block">
          <div className="rounded-[6px] border border-white/10 bg-white/[0.04] p-3">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#78f29a]">Signed in</p>
            <p className="mt-1 truncate text-sm font-medium text-white">{email}</p>
          </div>
          <form action="/api/auth/logout" method="post" className="mt-3">
            <button className={cn(ui.ghostDarkButton, "h-10 w-full")}>
              <LogOut size={15} />
              退出登录
            </button>
          </form>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-white/10 px-4 py-3 md:hidden">
          <div className="min-w-0">
            <p className="text-xs text-[#78f29a]">Signed in</p>
            <p className="truncate text-sm font-medium text-white">{email}</p>
          </div>
          <form action="/api/auth/logout" method="post">
            <button className={cn(ui.ghostDarkButton, "h-9")}>
              <LogOut size={15} />
              退出
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
