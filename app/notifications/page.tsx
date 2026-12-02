import { requireRole } from "@/lib/auth/session";
import { DashboardShell } from "@/components/shared/DashboardShell";
import { PageHeader } from "@/components/shared/StatCard";
import { NotificationsList } from "@/components/shared/NotificationsList";

export default async function Page() {
  const user = await requireRole(["ADMIN", "TEACHER", "STUDENT", "PARENT"]);
  return (
    <DashboardShell user={user}>
      <PageHeader title="Notifications" subtitle="Alerts about attendance, exams, fees and announcements." />
      <NotificationsList />
    </DashboardShell>
  );
}
