import { prisma } from "@/lib/prisma";
import { randomToken, sha256 } from "@/lib/auth/password";
import { timingSafeEqual } from "crypto";
import { HttpError } from "@/lib/api";
import { startOfDay } from "@/lib/utils";

export const attendancePercent = (present: number, total: number) => (total ? Math.round((present / total) * 1000) / 10 : 0);

export async function studentAttendance(studentId: string) {
  const rows = await prisma.attendance.groupBy({ by: ["status"], where: { studentId }, _count: true });
  const total = rows.reduce((a, r) => a + r._count, 0);
  const present = rows.filter((r) => r.status === "PRESENT" || r.status === "LATE").reduce((a, r) => a + r._count, 0);
  return { total, present, percent: attendancePercent(present, total) };
}

/** Creates a short-lived session. Returns the raw token ONCE (to be encoded in the QR); only its hash is stored. */
export async function openQrSession(opts: { classId: string; subjectId?: string | null; teacherId: string; minutes: number }) {
  const token = randomToken(24);
  const now = new Date();
  const session = await prisma.attendanceSession.create({
    data: {
      classId: opts.classId,
      subjectId: opts.subjectId ?? null,
      teacherId: opts.teacherId,
      date: startOfDay(now),
      startsAt: now,
      expiresAt: new Date(now.getTime() + opts.minutes * 60_000),
      tokenHash: sha256(token),
    },
  });
  return { session, payload: `${session.id}.${token}` };
}

/** Validates a scanned QR payload for a student and records attendance exactly once. */
export async function redeemQr(studentId: string, payload: string) {
  const [sessionId, token] = payload.split(".");
  if (!sessionId || !token) throw new HttpError(400, "Invalid QR code");

  const session = await prisma.attendanceSession.findUnique({ where: { id: sessionId } });
  if (!session || !session.isOpen) throw new HttpError(400, "This attendance session is not active");

  const a = Buffer.from(sha256(token));
  const b = Buffer.from(session.tokenHash);
  if (a.length !== b.length || !timingSafeEqual(a, b)) throw new HttpError(400, "Invalid QR code");

  const now = new Date();
  if (now < session.startsAt || now > session.expiresAt) throw new HttpError(410, "This QR code has expired");

  const student = await prisma.student.findUnique({ where: { id: studentId }, select: { classId: true, isActive: true } });
  if (!student || !student.isActive || student.classId !== session.classId) throw new HttpError(403, "You are not enrolled in this class");

  try {
    return await prisma.attendance.create({
      data: { studentId, sessionId, status: "PRESENT", method: "QR", markedById: null },
    });
  } catch (e: any) {
    if (e?.code === "P2002") throw new HttpError(409, "Attendance already marked");
    throw e;
  }
}
