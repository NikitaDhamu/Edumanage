import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SESSION_COOKIE, signToken, verifyToken, dashboardFor, type Role } from "./token";

export async function createSession(user: { id: string; role: Role; tokenVersion: number }, remember = false) {
  const token = await signToken({ uid: user.id, role: user.role, tv: user.tokenVersion }, remember);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    ...(remember ? { maxAge: 60 * 60 * 24 * 30 } : {}),
  });
}

export const clearSession = () => cookies().delete(SESSION_COOKIE);

/** Loads the user from the DB on every call so deactivation / logout-everywhere take effect immediately. */
export async function getCurrentUser() {
  const payload = await verifyToken(cookies().get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.uid },
    select: { id: true, email: true, name: true, role: true, isActive: true, tokenVersion: true },
  });
  if (!user || !user.isActive || user.tokenVersion !== payload.tv) return null;
  return user;
}

export type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

/** For server components / layouts. */
export async function requireRole(roles: Role[]): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!roles.includes(user.role)) redirect(dashboardFor(user.role));
  return user;
}
