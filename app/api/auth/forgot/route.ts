import { prisma } from "@/lib/prisma";
import { handler, clientIp, HttpError } from "@/lib/api";
import { forgotSchema } from "@/lib/validations";
import { randomToken, sha256 } from "@/lib/auth/password";
import { sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

export const POST = handler(async (req) => {
  if (!rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60_000)) throw new HttpError(429, "Too many requests");
  const { email } = forgotSchema.parse(await req.json());
  const user = await prisma.user.findUnique({ where: { email } });
  if (user?.isActive) {
    const token = randomToken(32);
    await prisma.user.update({ where: { id: user.id }, data: { resetTokenHash: sha256(token), resetTokenExpiry: new Date(Date.now() + 30 * 60_000) } });
    const link = `${process.env.APP_URL ?? "http://localhost:3000"}/reset-password?token=${token}`;
    await sendEmail(email, "Reset your EduManage password", `Use this link within 30 minutes:\n${link}`);
  }
  // Always the same response so the endpoint cannot be used to discover registered emails.
  return { ok: true };
});
