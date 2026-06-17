import { DashboardSidebar } from "@/components/dashboard-sidebar";
import { isAdminUser, requireUser } from "@/lib/auth";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireUser();

  return (
    <main className="min-h-screen bg-[#eef3eb] text-[#101713] md:grid md:grid-cols-[272px_1fr]">
      <DashboardSidebar email={user.email} isAdmin={isAdminUser(user)} />
      <section className="min-w-0 px-4 py-5 md:px-8 md:py-7">
        <div className="mx-auto max-w-6xl">{children}</div>
      </section>
    </main>
  );
}
