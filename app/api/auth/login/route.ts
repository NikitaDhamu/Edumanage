import { prisma } from "@/lib/prisma";
import { handler, HttpError, clientIp } from "@/lib/api";
import { loginSchema } from "@/lib/validations";
import { verifyPassword } from "@/lib/auth/password";
import { createSession } from "@/lib/auth/session";
import { dashboardFor } from "@/lib/auth/token";
import { rateLimit } from "@/lib/rate-limit";
import { audit } from "@/lib/services/audit";

export const POST = handler(async (req) => {
  const body = loginSchema.parse(await req.json());
  if (!rateLimit(`login:${clientIp(req)}:${body.email}`, 8, 5 * 60_000))
    throw new HttpError(429, "Too many attempts. Try again in a few minutes.");

  const user = await prisma.user.findUnique({ where: { email: body.email } });
  // Keep the role in the authentication decision so users cannot enter another role's portal.
  if (
    !user ||
    user.role !== body.role ||
    !user.isActive ||
    !(await verifyPassword(body.password, user.passwordHash))
  )
    throw new HttpError(401, "Incorrect email, password or role");

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await createSession(user, body.remember);
  await audit(user.id, "LOGIN", "User", user.id);
  return { redirect: dashboardFor(user.role) };
});
