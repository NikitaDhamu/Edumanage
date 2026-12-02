// Edge-safe (used by middleware): no Node-only imports here.
import { SignJWT, jwtVerify } from "jose";

export type Role = "ADMIN" | "TEACHER" | "STUDENT" | "PARENT";
export type SessionPayload = { uid: string; role: Role; tv: number };

export const SESSION_COOKIE = "em_session";
const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET is missing or too short");
  return new TextEncoder().encode(s);
};

export async function signToken(p: SessionPayload, remember: boolean) {
  return new SignJWT({ ...p })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(remember ? "30d" : "1d")
    .sign(secret());
}

export async function verifyToken(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { uid: payload.uid as string, role: payload.role as Role, tv: payload.tv as number };
  } catch {
    return null;
  }
}

export const dashboardFor = (role: Role) => `/${role.toLowerCase()}`;
