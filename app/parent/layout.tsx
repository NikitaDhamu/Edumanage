import { requireRole } from "@/lib/auth/session";
import { DashboardShell } from "@/components/shared/DashboardShell";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireRole(["PARENT"]);
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
