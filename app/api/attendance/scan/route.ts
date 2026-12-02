import { prisma } from "@/lib/prisma";
import { handler, requireUser, HttpError, clientIp } from "@/lib/api";
import { scanSchema } from "@/lib/validations";
import { redeemQr } from "@/lib/services/attendance";
import { rateLimit } from "@/lib/rate-limit";

export const POST = handler(async (req) => {
  const me = await requireUser("attendance:scan");
  if (!rateLimit(`scan:${me.id}:${clientIp(req)}`, 10, 60_000)) throw new HttpError(429, "Too many attempts");
  const { payload } = scanSchema.parse(await req.json());
  const student = await prisma.student.findUnique({ where: { userId: me.id } });
  if (!student) throw new HttpError(403, "No student profile");
  await redeemQr(student.id, payload);
  return { ok: true, message: "Attendance marked" };
});
