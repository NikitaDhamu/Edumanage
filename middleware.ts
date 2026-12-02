import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifyToken, dashboardFor } from "@/lib/auth/token";

const ROLE_PREFIX = ["admin", "teacher", "student", "parent"] as const;

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // CSRF defence-in-depth: state-changing API calls must come from our own origin.
  if (pathname.startsWith("/api") && !["GET", "HEAD", "OPTIONS"].includes(req.method)) {
    const origin = req.headers.get("origin");
    if (origin && new URL(origin).host !== req.headers.get("host")) {
      return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
    }
  }

  const session = await verifyToken(req.cookies.get(SESSION_COOKIE)?.value);
  const isApi = pathname.startsWith("/api");
  const publicApi = pathname.startsWith("/api/auth") || pathname === "/api/contact";

  if (isApi) {
    if (!publicApi && !session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    return NextResponse.next();
  }

  const prefix = ROLE_PREFIX.find((p) => pathname === `/${p}` || pathname.startsWith(`/${p}/`));
  const isShared = pathname.startsWith("/notifications");

  if ((prefix || isShared) && !session) return NextResponse.redirect(new URL("/login", req.url));
  if (prefix && session && session.role.toLowerCase() !== prefix) return NextResponse.redirect(new URL(dashboardFor(session.role), req.url));

  // Signed-in users skip the auth pages.
  if (session && ["/login", "/register"].includes(pathname)) return NextResponse.redirect(new URL(dashboardFor(session.role), req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"] };
