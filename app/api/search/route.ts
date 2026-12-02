import { prisma } from "@/lib/prisma";
import { handler, requireUser } from "@/lib/api";

// Global search. Results are filtered by the caller's role: only admins see people & payments.
export const GET = handler(async (req) => {
  const me = await requireUser();
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return { results: [] };
  const like = { contains: q, mode: "insensitive" as const };
  const results: { type: string; title: string; href?: string }[] = [];

  if (me.role === "ADMIN") {
    const [students, teachers, payments] = await Promise.all([
      prisma.student.findMany({ where: { OR: [{ studentCode: like }, { user: { name: like } }] }, include: { user: true }, take: 5 }),
      prisma.teacher.findMany({ where: { OR: [{ employeeCode: like }, { user: { name: like } }] }, include: { user: true }, take: 5 }),
      prisma.payment.findMany({ where: { receiptNo: like }, take: 5 }),
    ]);
    students.forEach((s) => results.push({ type: "Student", title: `${s.user.name} (${s.studentCode})`, href: `/admin/students?q=${s.studentCode}` }));
    teachers.forEach((t) => results.push({ type: "Teacher", title: `${t.user.name} (${t.employeeCode})` }));
    payments.forEach((p) => results.push({ type: "Payment", title: p.receiptNo, href: "/admin/fees" }));
  }
  const [departments, classes, subjects, announcements] = await Promise.all([
    prisma.department.findMany({ where: { name: like }, take: 5 }),
    prisma.class.findMany({ where: { name: like }, take: 5 }),
    prisma.subject.findMany({ where: { name: like }, take: 5 }),
    prisma.announcement.findMany({
      where: { title: like, ...(me.role === "ADMIN" ? {} : { OR: [{ audience: "ALL" as const }, { audience: `${me.role}S` as "TEACHERS" | "STUDENTS" | "PARENTS" }] }) },
      take: 5,
    }),
  ]);
  departments.forEach((d) => results.push({ type: "Department", title: d.name }));
  classes.forEach((c) => results.push({ type: "Class", title: c.name }));
  subjects.forEach((s) => results.push({ type: "Subject", title: s.name }));
  announcements.forEach((a) => results.push({ type: "Announcement", title: a.title }));
  return { results };
});
