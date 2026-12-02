import { prisma } from "@/lib/prisma";
import { handler, HttpError, clientIp } from "@/lib/api";
import { registerSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth/password";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/services/audit";

/**
 * Public sign-up is for PARENTS only. The role is fixed server-side (never read from the request), and the parent must
 * prove the link by supplying a valid student code AND the guardian phone number on file for that student.
 */
export const POST = handler(async (req) => {
  if (!rateLimit(`register:${clientIp(req)}`, 5, 10 * 60_000))
    throw new HttpError(429, "Too many attempts");
  const b = registerSchema.parse(await req.json());

  const student = await prisma.student.findUnique({
    where: { studentCode: b.studentCode.toUpperCase() },
  });
  const normalise = (s?: string | null) => (s ?? "").replace(/\D/g, "");
  if (
    !student ||
    !student.guardianPhone ||
    normalise(student.guardianPhone) !== normalise(b.guardianPhone)
  )
    throw new HttpError(
      400,
      "We could not verify that student. Check the student ID and the guardian phone number on file.",
    );
  if (await prisma.user.findUnique({ where: { email: b.email } }))
    throw new HttpError(409, "An account with this email already exists");

  const user = await prisma.user.create({
    data: {
      email: b.email,
      name: b.name,
      role: "PARENT",
      passwordHash: await hashPassword(b.password),
      parent: {
        create: {
          children: { create: { studentId: student.id, verified: true } },
        },
      },
    },
  });
  await audit(user.id, "PARENT_REGISTERED", "User", user.id, {
    studentId: student.id,
  });
  return { ok: true };
});
