import { prisma } from "@/lib/prisma";
import { handler } from "@/lib/api";
import { clearSession, getCurrentUser } from "@/lib/auth/session";
import { audit } from "@/lib/services/audit";

export const POST = handler(async () => {
  const user = await getCurrentUser();
  if (user) {
    // Bumping tokenVersion invalidates this session token everywhere, so logout is server-enforced, not just cookie deletion.
    await prisma.user.update({ where: { id: user.id }, data: { tokenVersion: { increment: 1 } } });
    await audit(user.id, "LOGOUT", "User", user.id);
  }
  clearSession();
  return { ok: true };
});
