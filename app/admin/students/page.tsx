import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader, EmptyState } from "@/components/shared/StatCard";
import { Card } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function StudentsPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = searchParams.q?.trim();
  const students = await prisma.student.findMany({
    where: { isActive: true, ...(q ? { OR: [{ studentCode: { contains: q, mode: "insensitive" } }, { user: { name: { contains: q, mode: "insensitive" } } }] } : {}) },
    include: { user: { select: { name: true, email: true } }, class: { select: { name: true } }, department: { select: { name: true } } },
    orderBy: { studentCode: "asc" },
    take: 200,
  });
  return (
    <>
      <PageHeader title="Students" subtitle={`${students.length} active ${students.length === 1 ? "student" : "students"}`}
        action={<Link href="/admin/students/new" className="rounded-lg bg-royal px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700">Add student</Link>} />
      <form className="mb-4 max-w-sm"><input name="q" defaultValue={q} placeholder="Search by name or student ID" className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm dark:border-slate-600 dark:bg-slate-800" /></form>
      {students.length === 0 ? <EmptyState title="No students found" hint="Try a different search, or add a student." /> : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-muted dark:bg-slate-800"><tr>{["Student ID", "Name", "Email", "Department", "Class", "Admitted"].map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {students.map((s) => (
                <tr key={s.id}><td className="px-4 py-3 font-mono text-xs">{s.studentCode}</td><td className="px-4 py-3 font-medium">{s.user.name}</td><td className="px-4 py-3 text-muted">{s.user.email}</td><td className="px-4 py-3">{s.department.name}</td><td className="px-4 py-3">{s.class.name}</td><td className="px-4 py-3 text-muted">{formatDate(s.admissionDate)}</td></tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
