import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/shared/StatCard";
import { Card } from "@/components/ui/card";
import { StudentForm } from "@/components/forms/StudentForm";

export const dynamic = "force-dynamic";

export default async function NewStudent() {
  const [departments, classes] = await Promise.all([
    prisma.department.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.class.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, course: { select: { departmentId: true } } } }),
  ]);
  return (
    <>
      <PageHeader title="Add student" subtitle="A student ID and a temporary password are generated automatically." />
      <Card className="max-w-3xl"><StudentForm departments={departments} classes={classes.map((c) => ({ id: c.id, name: c.name, departmentId: c.course.departmentId }))} /></Card>
    </>
  );
}
