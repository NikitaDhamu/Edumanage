import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth/session";
import { StatCard, PageHeader, EmptyState } from "@/components/shared/StatCard";
import { Card, CardTitle } from "@/components/ui/card";
import { studentAttendance } from "@/lib/services/attendance";
import { buildInsights } from "@/lib/services/insights";
import { formatCurrency, percent } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ParentDashboard() {
  const me = await requireRole(["PARENT"]);
  // Only children linked to THIS parent AND verified are ever loaded.
  const links = await prisma.parentStudent.findMany({
    where: { verified: true, parent: { userId: me.id } },
    include: { student: { include: { user: { select: { name: true } }, class: true, fees: true, examResults: { where: { examSubject: { examination: { isPublished: true } } }, include: { examSubject: { include: { subject: true, examination: true } } } } } } },
  });
  if (!links.length) return <EmptyState title="No linked children yet" hint="Ask the school office to verify your link to a student." />;

  const cards = await Promise.all(links.map(async ({ student: s, relation }) => {
    const att = await studentAttendance(s.id);
    const marks = s.examResults.map((r) => ({ subject: r.examSubject.subject.name, pct: percent(r.marks, r.examSubject.maxMarks), at: r.examSubject.examination.startDate }));
    return { s, relation, att, marks, balance: s.fees.reduce((a, f) => a + Number(f.amountDue) - Number(f.amountPaid), 0), insights: buildInsights({ attendancePercent: att.percent, attendanceTotal: att.total, marks }) };
  }));

  return (
    <>
      <PageHeader title="Your children" subtitle="Attendance, results and fees for each linked student." />
      <div className="space-y-6">
        {cards.map(({ s, relation, att, marks, balance, insights }) => (
          <Card key={s.id}>
            <CardTitle className="text-base">{s.user.name} <span className="font-normal text-muted">· {s.class.name} · {relation}</span></CardTitle>
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Attendance" value={att.total ? `${att.percent}%` : "No data"} tone={att.percent >= 75 ? "good" : "warn"} />
              <StatCard label="Academic average" value={marks.length ? `${Math.round(marks.reduce((a, m) => a + m.pct, 0) / marks.length)}%` : "No results"} />
              <StatCard label="Fee balance" value={formatCurrency(balance)} tone={balance > 0 ? "warn" : "good"} />
            </div>
            <ul className="mt-4 space-y-1 text-sm">{insights.map((i, k) => <li key={k} className={i.level === "warning" ? "text-warning" : i.level === "positive" ? "text-success" : "text-muted"}>{i.message}</li>)}</ul>
          </Card>
        ))}
      </div>
    </>
  );
}
