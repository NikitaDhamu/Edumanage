import type { Role } from "@/lib/auth/token";

export type NavItem = { href: string; label: string; icon: string };

export const NAV: Record<Role, NavItem[]> = {
  ADMIN: [
    { href: "/admin", label: "Institution overview", icon: "LayoutDashboard" },
    { href: "/admin/students", label: "Student management", icon: "Users" },
    { href: "/admin/fees", label: "Fee management", icon: "Wallet" },
    { href: "/notifications", label: "Notifications", icon: "Bell" },
  ],
  TEACHER: [
    { href: "/teacher", label: "Teaching overview", icon: "LayoutDashboard" },
    { href: "/teacher/attendance", label: "QR attendance", icon: "QrCode" },
    { href: "/notifications", label: "Notifications", icon: "Bell" },
  ],
  STUDENT: [
    { href: "/student", label: "My dashboard", icon: "LayoutDashboard" },
    { href: "/student/scan", label: "Scan attendance", icon: "ScanLine" },
    { href: "/notifications", label: "Notifications", icon: "Bell" },
  ],
  PARENT: [
    { href: "/parent", label: "Children overview", icon: "LayoutDashboard" },
    { href: "/notifications", label: "Notifications", icon: "Bell" },
  ],
};
