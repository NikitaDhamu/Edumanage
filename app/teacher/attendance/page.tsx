import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";
import { PageHeader } from "@/components/shared/StatCard";
import { QrSessionPanel } from "@/components/attendance/QrSessionPanel";

export const dynamic = "force-dynamic";

export default async function Page() {
  const me = await requireRole(["TEACHER"]);
  const teacher = await prisma.teacher.findUnique({ where: { userId: me.id } });
  const slots = teacher ? await prisma.timetable.findMany({ where: { teacherId: teacher.id }, include: { class: { select: { id: true, name: true } }, subject: { select: { id: true, name: true, classId: true } } } }) : [];
  const classes = [...new Map(slots.map((s) => [s.class.id, s.class])).values()];
  const subjects = [...new Map(slots.map((s) => [s.subject.id, s.subject])).values()];
  return (
    <>
      <PageHeader title="QR attendance" subtitle="Each code is short-lived and works once per student." />
      <QrSessionPanel classes={classes} subjects={subjects} />
    </>
  );
}
