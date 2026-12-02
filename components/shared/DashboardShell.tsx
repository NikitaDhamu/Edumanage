import { NAV } from "@/lib/nav";
import { dashboardFor } from "@/lib/auth/token";
import type { CurrentUser } from "@/lib/auth/session";
import { MobileNav, Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function DashboardShell({ user, children }: { user: CurrentUser; children: React.ReactNode }) {
  const items = NAV[user.role];
  const home = dashboardFor(user.role);
  return (
    <div className="flex min-h-screen flex-col bg-surface dark:bg-slate-950 md:flex-row">
      <Sidebar items={items} homeHref={home} />
      <MobileNav items={items} homeHref={home} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar name={user.name} role={user.role} />
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
