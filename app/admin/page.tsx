import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { StatCard, PageHeader } from "@/components/shared/StatCard";
import { BarCard, LineCard, PieCard } from "@/components/charts/Charts";
import { Card, CardTitle } from "@/components/ui/card";
import {
  formatCurrency,
  formatDate,
  monthKey,
  percent,
  startOfDay,
} from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const now = new Date();
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const weekAgo = startOfDay(new Date(now.getTime() - 6 * 864e5));

  const [
    students,
    teachers,
    departments,
    classes,
    upcomingExams,
    activeAssignments,
    openFees,
    todayRecs,
    weekRecs,
    deptCounts,
    payments,
    enrolled,
    recentStudents,
    recentPayments,
    exams,
  ] = await Promise.all([
    prisma.student.count({ where: { isActive: true } }),
    prisma.teacher.count({ where: { isActive: true } }),
    prisma.department.count(),
    prisma.class.count(),
    prisma.examination.count({ where: { startDate: { gte: now } } }),
    prisma.assignment.count({ where: { dueDate: { gte: now } } }),
    prisma.studentFee.aggregate({
      where: { status: { not: "PAID" } },
      _sum: { amountDue: true, amountPaid: true },
    }),
    prisma.attendance.findMany({
      where: { session: { date: startOfDay() } },
      select: { status: true },
    }),
    prisma.attendance.findMany({
      where: { session: { date: { gte: weekAgo } } },
      select: { status: true, session: { select: { date: true } } },
    }),
    prisma.department.findMany({
      select: { name: true, _count: { select: { students: true } } },
    }),
    prisma.payment.findMany({
      where: { paidAt: { gte: sixMonthsAgo } },
      select: { amount: true, paidAt: true },
    }),
    prisma.student.findMany({
      where: { admissionDate: { gte: sixMonthsAgo } },
      select: { admissionDate: true },
    }),
    prisma.student.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      include: {
        user: { select: { name: true } },
        class: { select: { name: true } },
      },
    }),
    prisma.payment.findMany({
      orderBy: { paidAt: "desc" },
      take: 5,
      include: {
        studentFee: {
          include: {
            student: { include: { user: { select: { name: true } } } },
          },
        },
      },
    }),
    prisma.examResult.groupBy({ by: ["grade"], _count: true }),
  ]);

  const pendingFees =
    Number(openFees._sum.amountDue ?? 0) -
    Number(openFees._sum.amountPaid ?? 0);
  const todayPct = percent(
    todayRecs.filter((r) => r.status === "PRESENT" || r.status === "LATE")
      .length,
    todayRecs.length,
  );

  const months = Array.from({ length: 6 }, (_, i) =>
    monthKey(new Date(now.getFullYear(), now.getMonth() - 5 + i, 1)),
  );
  const enrolByMonth = months.map((m) => ({
    name: m,
    value: enrolled.filter((s) => monthKey(s.admissionDate) === m).length,
  }));
  const feeByMonth = months.map((m) => ({
    name: m,
    value: payments
      .filter((p) => monthKey(p.paidAt) === m)
      .reduce((a, p) => a + Number(p.amount), 0),
  }));

  const days = Array.from({ length: 7 }, (_, i) =>
    startOfDay(new Date(now.getTime() - (6 - i) * 864e5)),
  );
  const attTrend = days.map((d) => {
    const rows = weekRecs.filter(
      (r) => startOfDay(r.session.date).getTime() === d.getTime(),
    );
    return {
      name: d.toLocaleDateString("en-US", { weekday: "short" }),
      value: percent(
        rows.filter((r) => r.status === "PRESENT" || r.status === "LATE")
          .length,
        rows.length,
      ),
    };
  });

  return (
    <>
      <PageHeader
        title="Management overview"
        subtitle="Institution-wide performance, operations and financial activity."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total students" value={students} />
        <StatCard label="Total teachers" value={teachers} />
        <StatCard label="Departments" value={departments} />
        <StatCard label="Classes" value={classes} />
        <StatCard
          label="Today's attendance"
          value={todayRecs.length ? `${todayPct}%` : "No data"}
          tone={todayPct >= 75 ? "good" : "warn"}
        />
        <StatCard
          label="Pending fees"
          value={formatCurrency(pendingFees)}
          tone={pendingFees > 0 ? "warn" : "good"}
        />
        <StatCard label="Upcoming examinations" value={upcomingExams} />
        <StatCard label="Active assignments" value={activeAssignments} />
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/admin/students/new"
          className="rounded-lg bg-royal px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Add student
        </Link>
        <Link
          href="/admin/students"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold dark:border-slate-600 dark:bg-slate-800"
        >
          View students
        </Link>
        <Link
          href="/admin/fees"
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold dark:border-slate-600 dark:bg-slate-800"
        >
          Manage fees
        </Link>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <BarCard title="Monthly student enrolment" data={enrolByMonth} />
        <LineCard
          title="Attendance, last 7 days (%)"
          data={attTrend}
          color="#16A34A"
        />
        <BarCard
          title="Fee collection by month (₹)"
          data={feeByMonth}
          color="#172554"
        />
        <PieCard
          title="Students by department"
          data={deptCounts.map((d) => ({
            name: d.name,
            value: d._count.students,
          }))}
        />
        <PieCard
          title="Examination grades"
          data={exams.map((e) => ({ name: e.grade, value: e._count }))}
        />
        <div className="grid gap-4">
          <Card>
            <CardTitle>Newly registered students</CardTitle>
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {recentStudents.map((s) => (
                <li key={s.id} className="flex justify-between py-2">
                  <span>{s.user.name}</span>
                  <span className="text-muted">{s.class.name}</span>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardTitle>Recent payments</CardTitle>
            <ul className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
              {recentPayments.length === 0 && (
                <li className="py-2 text-muted">No payments yet</li>
              )}
              {recentPayments.map((p) => (
                <li key={p.id} className="flex justify-between py-2">
                  <span>{p.studentFee.student.user.name}</span>
                  <span className="text-muted">
                    {formatCurrency(Number(p.amount))} · {formatDate(p.paidAt)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
