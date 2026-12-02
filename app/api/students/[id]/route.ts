import { prisma } from "@/lib/prisma";
import { handler, requireUser, HttpError } from "@/lib/api";
import { studentUpdateSchema } from "@/lib/validations";
import { audit } from "@/lib/services/audit";

export const PATCH = handler(async (req, { params }) => {
  const me = await requireUser("student:update");
  const b = studentUpdateSchema.parse(await req.json());
  const existing = await prisma.student.findUnique({
    where: { id: params.id },
  });
  if (!existing) throw new HttpError(404, "Student not found");
  const { name, ...rest } = b;
  const student = await prisma.$transaction(async (tx) => {
    const updated = await tx.student.update({
      where: { id: params.id },
      data: rest,
    });
    if (name) {
      await tx.user.update({
        where: { id: existing.userId },
        data: { name },
      });
    }
    return updated;
  });
  await audit(me.id, "STUDENT_UPDATED", "Student", student.id, {
    fields: Object.keys(b),
  });
  return { student };
});

// "Delete" is a soft deactivation so attendance, marks and payment history stay intact.
export const DELETE = handler(async (_req, { params }) => {
  const me = await requireUser("student:delete");
  const s = await prisma.student.findUnique({ where: { id: params.id } });
  if (!s) throw new HttpError(404, "Student not found");
  await prisma.$transaction([
    prisma.student.update({ where: { id: s.id }, data: { isActive: false } }),
    prisma.user.update({
      where: { id: s.userId },
      data: { isActive: false, tokenVersion: { increment: 1 } },
    }),
  ]);
  await audit(me.id, "STUDENT_DEACTIVATED", "Student", s.id);
  return { ok: true };
});
