import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";
import { StatCard, PageHeader, EmptyState } from "@/components/shared/StatCard";
import { BarCard } from "@/components/charts/Charts";
import { Card, CardTitle } from "@/components/ui/card";
import { percent, startOfDay } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeacherDashboard() {
  const me = await requireRole(["TEACHER"]);
  const teacher = await prisma.teacher.findUnique({ where: { userId: me.id } });
  if (!teacher)
    return <EmptyState title="No teacher profile linked to this account" />;

  const jsDay = new Date().getDay();
  const today = jsDay === 0 ? 7 : jsDay;
  const slots = await prisma.timetable.findMany({
    where: { teacherId: teacher.id },
    include: {
      class: { select: { id: true, name: true } },
      subject: { select: { name: true } },
    },
    orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
  });
  const classIds = [...new Set(slots.map((s) => s.classId))];
  const todaySlots = slots.filter((s) => s.dayOfWeek === today);

  const [
    studentCount,
    upcomingExams,
    pendingAssignments,
    todaySessions,
    attendance,
    results,
  ] = await Promise.all([
    prisma.student.count({
      where: { classId: { in: classIds }, isActive: true },
    }),
    prisma.examination.count({
      where: { classId: { in: classIds }, startDate: { gte: new Date() } },
    }),
    prisma.assignment.count({
      where: { teacherId: teacher.id, dueDate: { gte: new Date() } },
    }),
    prisma.attendanceSession.findMany({
      where: { teacherId: teacher.id, date: startOfDay() },
      select: { classId: true },
    }),
    prisma.attendance.findMany({
      where: { session: { classId: { in: classIds } } },
      select: {
        status: true,
        session: { select: { class: { select: { name: true } } } },
      },
    }),
    prisma.examResult.findMany({
      where: { examSubject: { subject: { teacherId: teacher.id } } },
      select: {
        marks: true,
        examSubject: {
          select: { maxMarks: true, subject: { select: { name: true } } },
        },
      },
    }),
  ]);

  const pending = todaySlots.filter(
    (s) => !todaySessions.some((x) => x.classId === s.classId),
  ).length;
  const byClass = new Map<string, { p: number; t: number }>();
  attendance.forEach((a) => {
    const k = a.session.class.name;
    const c = byClass.get(k) ?? { p: 0, t: 0 };
    c.t++;
    if (a.status === "PRESENT" || a.status === "LATE") c.p++;
    byClass.set(k, c);
  });
  const bySubject = new Map<string, { s: number; m: number }>();
  results.forEach((r) => {
    const k = r.examSubject.subject.name;
    const c = bySubject.get(k) ?? { s: 0, m: 0 };
    c.s += r.marks;
    c.m += r.examSubject.maxMarks;
    bySubject.set(k, c);
  });

  return (
    <>
      <PageHeader
        title={`Welcome, ${me.name.split(" ")[0]}`}
        subtitle="Your classes, attendance and results at a glance."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Assigned classes" value={classIds.length} />
        <StatCard label="Total students" value={studentCount} />
        <StatCard label="Today's classes" value={todaySlots.length} />
        <StatCard
          label="Attendance pending today"
          value={pending}
          tone={pending ? "warn" : "good"}
        />
        <StatCard label="Upcoming examinations" value={upcomingExams} />
        <StatCard label="Active assignments" value={pendingAssignments} />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <BarCard
          title="Class attendance (%)"
          data={[...byClass].map(([name, c]) => ({
            name,
            value: percent(c.p, c.t),
          }))}
          color="#16A34A"
        />
        <BarCard
          title="Subject-wise average (%)"
          data={[...bySubject].map(([name, c]) => ({
            name,
            value: percent(c.s, c.m),
          }))}
        />
      </div>
      <Card className="mt-6">
        <CardTitle>Today&apos;s schedule</CardTitle>
        {todaySlots.length === 0 ? (
          <p className="text-sm text-muted">No classes scheduled today.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
            {todaySlots.map((s) => (
              <li key={s.id} className="flex justify-between py-2">
                <span>
                  {s.startTime}–{s.endTime} · {s.subject.name}
                </span>
                <span className="text-muted">
                  {s.class.name} · {s.room}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
