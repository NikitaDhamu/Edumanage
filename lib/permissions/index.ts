import type { Role } from "@/lib/auth/token";

export type Action =
  | "student:create" | "student:update" | "student:delete" | "student:list"
  | "teacher:manage"
  | "attendance:session" | "attendance:scan"
  | "payment:record" | "fee:view_all"
  | "exam:manage" | "marks:enter"
  | "announcement:manage" | "audit:view" | "report:generate";

const matrix: Record<Role, Action[]> = {
  ADMIN: [
    "student:create", "student:update", "student:delete", "student:list", "teacher:manage",
    "attendance:session", "payment:record", "fee:view_all", "exam:manage", "marks:enter",
    "announcement:manage", "audit:view", "report:generate",
  ],
  TEACHER: ["student:list", "attendance:session", "marks:enter"],
  STUDENT: ["attendance:scan"],
  PARENT: [],
};

export const can = (role: Role, action: Action) => matrix[role].includes(action);
