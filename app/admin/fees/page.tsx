import { prisma } from "@/lib/prisma";
import { PageHeader, StatCard, EmptyState } from "@/components/shared/StatCard";
import { Card } from "@/components/ui/card";
import { RecordPaymentForm } from "@/components/payments/RecordPaymentForm";
import { formatCurrency, formatDate, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function FeesPage() {
  const fees = await prisma.studentFee.findMany({
    include: { student: { include: { user: { select: { name: true } } } }, feeStructure: { select: { name: true } } },
    orderBy: [{ status: "asc" }, { dueDate: "asc" }],
    take: 200,
  });
  const due = fees.reduce((a, f) => a + Number(f.amountDue), 0);
  const paid = fees.reduce((a, f) => a + Number(f.amountPaid), 0);
  const overdue = fees.filter((f) => f.status === "OVERDUE").length;
  return (
    <>
      <PageHeader title="Fees" subtitle="Assigned fees, balances and payments." />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total billed" value={formatCurrency(due)} />
        <StatCard label="Collected" value={formatCurrency(paid)} tone="good" />
        <StatCard label="Overdue records" value={overdue} tone={overdue ? "bad" : "good"} />
      </div>
      {fees.length === 0 ? <EmptyState title="No fees assigned yet" /> : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-muted dark:bg-slate-800"><tr>{["Student", "Fee", "Due", "Paid", "Balance", "Status", ""].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {fees.map((f) => {
                const bal = Number(f.amountDue) - Number(f.amountPaid);
                return (
                  <tr key={f.id}>
                    <td className="px-4 py-3 font-medium">{f.student.user.name}</td>
                    <td className="px-4 py-3">{f.feeStructure.name}<div className="text-xs text-muted">Due {formatDate(f.dueDate)}</div></td>
                    <td className="px-4 py-3">{formatCurrency(Number(f.amountDue))}</td>
                    <td className="px-4 py-3">{formatCurrency(Number(f.amountPaid))}</td>
                    <td className="px-4 py-3">{formatCurrency(bal)}</td>
                    <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", f.status === "PAID" && "bg-green-100 text-success", f.status === "PARTIAL" && "bg-amber-100 text-warning", f.status === "PENDING" && "bg-slate-100 text-muted", f.status === "OVERDUE" && "bg-red-100 text-danger")}>{f.status}</span></td>
                    <td className="px-4 py-3">{bal > 0 && <RecordPaymentForm studentFeeId={f.id} outstanding={bal} />}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
