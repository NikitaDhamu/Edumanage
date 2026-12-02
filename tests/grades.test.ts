import { describe, expect, it } from "vitest";
import { calcGrade } from "@/lib/services/grades";
import { buildInsights } from "@/lib/services/insights";
import { feeStatus } from "@/lib/services/fee-status";

describe("grades", () => {
  it("maps percentages to grades", () => {
    expect(calcGrade(95, 100)).toBe("A+");
    expect(calcGrade(45, 50)).toBe("A+");
    expect(calcGrade(70, 100)).toBe("B+");
    expect(calcGrade(34, 100)).toBe("F");
    expect(calcGrade(10, 0)).toBe("F");
  });
});

describe("fee status", () => {
  const future = new Date(Date.now() + 864e5);
  const past = new Date(Date.now() - 864e5);
  it("derives status from amounts and due date", () => {
    expect(feeStatus(1000, 1000, past)).toBe("PAID");
    expect(feeStatus(1000, 400, future)).toBe("PARTIAL");
    expect(feeStatus(1000, 0, future)).toBe("PENDING");
    expect(feeStatus(1000, 0, past)).toBe("OVERDUE");
  });
});

describe("insights", () => {
  it("flags low attendance and falling marks", () => {
    const out = buildInsights({
      attendancePercent: 60, attendanceTotal: 10,
      marks: [{ subject: "Physics", pct: 80, at: new Date("2026-01-01") }, { subject: "Physics", pct: 55, at: new Date("2026-03-01") }],
    });
    expect(out.some((i) => i.message.includes("below the 75%"))).toBe(true);
    expect(out.some((i) => i.message.includes("dropped"))).toBe(true);
  });
  it("does not flag with too few records", () => {
    expect(buildInsights({ attendancePercent: 10, attendanceTotal: 2, marks: [] })[0].level).toBe("info");
  });
});
