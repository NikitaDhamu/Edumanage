import { prisma } from "@/lib/prisma";
import { handler, requireUser, HttpError } from "@/lib/api";

// Live progress for the teacher who owns the session (admins may also watch).
export const GET = handler(async (_req, { params }) => {
  const me = await requireUser("attendance:session");
  const s = await prisma.attendanceSession.findUnique({ where: { id: params.id }, include: { teacher: true } });
  if (!s) throw new HttpError(404, "Session not found");
  if (me.role === "TEACHER" && s.teacher.userId !== me.id) throw new HttpError(403, "Not your session");
  const [present, enrolled] = await Promise.all([
    prisma.attendance.count({ where: { sessionId: s.id, status: { in: ["PRESENT", "LATE"] } } }),
    prisma.student.count({ where: { classId: s.classId, isActive: true } }),
  ]);
  return { present, enrolled, expiresAt: s.expiresAt, isOpen: s.isOpen && s.expiresAt > new Date() };
});
