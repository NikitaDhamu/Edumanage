import { prisma } from "@/lib/prisma";
import { handler, HttpError } from "@/lib/api";
import { resetSchema } from "@/lib/validations";
import { hashPassword, sha256 } from "@/lib/auth/password";
import { audit } from "@/lib/services/audit";

export const POST = handler(async (req) => {
  const { token, password } = resetSchema.parse(await req.json());
  const user = await prisma.user.findFirst({ where: { resetTokenHash: sha256(token), resetTokenExpiry: { gt: new Date() } } });
  if (!user) throw new HttpError(400, "This reset link is invalid or has expired");
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(password), resetTokenHash: null, resetTokenExpiry: null, tokenVersion: { increment: 1 } },
  });
  await audit(user.id, "PASSWORD_RESET", "User", user.id);
  return { ok: true };
});
