import { beforeAll, describe, expect, it } from "vitest";
import { signToken, verifyToken } from "@/lib/auth/token";

beforeAll(() => { process.env.AUTH_SECRET = "test-secret-that-is-long-enough-123"; });

describe("session tokens", () => {
  it("round-trips a valid token", async () => {
    const t = await signToken({ uid: "u1", role: "TEACHER", tv: 3 }, false);
    expect(await verifyToken(t)).toEqual({ uid: "u1", role: "TEACHER", tv: 3 });
  });
  it("rejects tampered or missing tokens", async () => {
    const t = await signToken({ uid: "u1", role: "ADMIN", tv: 0 }, false);
    expect(await verifyToken(t.slice(0, -2) + "xx")).toBeNull();
    expect(await verifyToken(undefined)).toBeNull();
  });
});
