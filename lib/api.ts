import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getCurrentUser, type CurrentUser } from "@/lib/auth/session";
import { can, type Action } from "@/lib/permissions";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Authenticates the request and (optionally) authorises a permission. Never trusts client-sent roles. */
export async function requireUser(action?: Action): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Not authenticated");
  if (action && !can(user.role, action)) throw new HttpError(403, "Not allowed");
  return user;
}

type Handler = (req: Request, ctx: { params: Record<string, string> }) => Promise<Response | object>;

export const handler =
  (fn: Handler) =>
  async (req: Request, ctx: { params: Record<string, string> }) => {
    try {
      const out = await fn(req, ctx);
      return out instanceof Response ? out : NextResponse.json(out);
    } catch (e) {
      if (e instanceof ZodError) return NextResponse.json({ error: "Validation failed", issues: e.flatten().fieldErrors }, { status: 400 });
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      console.error(e);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };

export const clientIp = (req: Request) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
