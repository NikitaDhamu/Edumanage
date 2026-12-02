import { describe, expect, it } from "vitest";
import { can } from "@/lib/permissions";

describe("role permissions", () => {
  it("only admins manage students and payments", () => {
    expect(can("ADMIN", "student:create")).toBe(true);
    for (const r of ["TEACHER", "STUDENT", "PARENT"] as const) {
      expect(can(r, "student:create")).toBe(false);
      expect(can(r, "payment:record")).toBe(false);
    }
  });
  it("only students can scan, only staff can open sessions", () => {
    expect(can("STUDENT", "attendance:scan")).toBe(true);
    expect(can("TEACHER", "attendance:scan")).toBe(false);
    expect(can("TEACHER", "attendance:session")).toBe(true);
    expect(can("PARENT", "attendance:session")).toBe(false);
  });
});
