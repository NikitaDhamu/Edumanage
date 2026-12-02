import { Logo } from "@/components/shared/Logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden flex-col justify-between bg-navy p-10 text-white lg:flex">
        <Logo light />
        <div>
          <p className="max-w-sm text-3xl font-bold leading-tight">One Platform. Smarter Education. Better Management.</p>
          <p className="mt-3 max-w-sm text-blue-100/80">Attendance, exams, fees and communication for admins, teachers, students and parents.</p>
        </div>
        <p className="text-xs text-blue-100/60">© {new Date().getFullYear()} EduManage</p>
      </aside>
      <main className="grid place-items-center p-6"><div className="w-full max-w-md">{children}</div></main>
    </div>
  );
}
