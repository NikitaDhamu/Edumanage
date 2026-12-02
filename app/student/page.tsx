import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";
import { StatCard, PageHeader, EmptyState } from "@/components/shared/StatCard";
import { BarCard } from "@/components/charts/Charts";
import { Card, CardTitle } from "@/components/ui/card";
import { studentAttendance } from "@/lib/services/attendance";
import { buildInsights } from "@/lib/services/insights";
import { formatCurrency, formatDate, percent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentDashboard() {
  const me = await requireRole(["STUDENT"]);
  // Data is always scoped by the signed-in user's own student record.
  const student = await prisma.student.findUnique({
    where: { userId: me.id },
    include: { class: true, department: true },
  });
  if (!student)
    return <EmptyState title="No student profile linked to this account" />;

  const [att, results, exams, assignments, fees] = await Promise.all([
    studentAttendance(student.id),
    prisma.examResult.findMany({
      where: {
        studentId: student.id,
        examSubject: { examination: { isPublished: true } },
      },
      include: {
        examSubject: { include: { subject: true, examination: true } },
      },
    }),
    prisma.examination.findMany({
      where: { classId: student.classId, startDate: { gte: new Date() } },
      orderBy: { startDate: "asc" },
      take: 3,
    }),
    prisma.assignment.findMany({
      where: {
        classId: student.classId,
        dueDate: { gte: new Date() },
        submissions: { none: { studentId: student.id } },
      },
      include: { subject: true },
      orderBy: { dueDate: "asc" },
      take: 5,
    }),
    prisma.studentFee.findMany({ where: { studentId: student.id } }),
  ]);

  const marks = results.map((r) => ({
    subject: r.examSubject.subject.name,
    pct: percent(r.marks, r.examSubject.maxMarks),
    at: r.examSubject.examination.startDate,
  }));
  const avg = marks.length
    ? Math.round(marks.reduce((a, m) => a + m.pct, 0) / marks.length)
    : 0;
  const balance = fees.reduce(
    (a, f) => a + Number(f.amountDue) - Number(f.amountPaid),
    0,
  );
  const insights = buildInsights({
    attendancePercent: att.percent,
    attendanceTotal: att.total,
    marks,
  });

  return (
    <>
      <PageHeader
        title={`Hello, ${me.name.split(" ")[0]}`}
        subtitle={`${student.studentCode} · ${student.class.name} · ${student.department.name}`}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Attendance"
          value={att.total ? `${att.percent}%` : "No data"}
          tone={att.percent >= 75 ? "good" : "warn"}
        />
        <StatCard
          label="Academic average"
          value={marks.length ? `${avg}%` : "No results"}
        />
        <StatCard label="Upcoming exams" value={exams.length} />
        <StatCard label="Pending assignments" value={assignments.length} />
        <StatCard
          label="Fee balance"
          value={formatCurrency(balance)}
          tone={balance > 0 ? "warn" : "good"}
        />
      </div>
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <BarCard
          title="Subject-wise marks (%)"
          data={marks.map((m) => ({
            name: m.subject,
            value: Math.round(m.pct),
          }))}
        />
        <Card>
          <CardTitle>Insights</CardTitle>
          <ul className="space-y-2 text-sm">
            {insights.map((i, k) => (
              <li
                key={k}
                className={
                  i.level === "warning"
                    ? "text-warning"
                    : i.level === "positive"
                      ? "text-success"
                      : "text-muted"
                }
              >
                {i.message}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted">
            Based on simple rules, not predictions. Talk to your teacher about
            anything flagged.
          </p>
        </Card>
        <Card>
          <CardTitle>Upcoming examinations</CardTitle>
          {exams.length === 0 ? (
            <p className="text-sm text-muted">Nothing scheduled.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {exams.map((e) => (
                <li key={e.id} className="flex justify-between">
                  <span>{e.name}</span>
                  <span className="text-muted">{formatDate(e.startDate)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardTitle>Assignments to submit</CardTitle>
          {assignments.length === 0 ? (
            <p className="text-sm text-muted">You&apos;re up to date.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {assignments.map((a) => (
                <li key={a.id} className="flex justify-between">
                  <span>
                    {a.title} · {a.subject.name}
                  </span>
                  <span className="text-muted">
                    Due {formatDate(a.dueDate)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
