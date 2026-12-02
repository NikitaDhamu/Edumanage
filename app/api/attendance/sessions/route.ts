import QRCode from "qrcode";
import { prisma } from "@/lib/prisma";
import { handler, requireUser, HttpError } from "@/lib/api";
import { sessionCreateSchema } from "@/lib/validations";
import { openQrSession } from "@/lib/services/attendance";
import { audit } from "@/lib/services/audit";

export const POST = handler(async (req) => {
  const me = await requireUser("attendance:session");
  const b = sessionCreateSchema.parse(await req.json());

  const teacher = await prisma.teacher.findUnique({ where: { userId: me.id } });
  if (!teacher) throw new HttpError(403, "Only teachers can open a QR session");
  // Authorisation: the teacher must actually be assigned to this class.
  const assigned = await prisma.timetable.findFirst({ where: { teacherId: teacher.id, classId: b.classId } });
  if (!assigned) throw new HttpError(403, "You are not assigned to this class");

  const { session, payload } = await openQrSession({ ...b, teacherId: teacher.id });
  const qr = await QRCode.toDataURL(payload, { margin: 1, width: 320 });
  await audit(me.id, "ATTENDANCE_SESSION_OPENED", "AttendanceSession", session.id, { classId: b.classId });
  return { sessionId: session.id, expiresAt: session.expiresAt, qr };
});
