import Link from "next/link";
import { GraduationCap } from "lucide-react";

export const Logo = ({ href = "/", light = false }: { href?: string; light?: boolean }) => (
  <Link href={href} className="flex items-center gap-2 font-bold tracking-tight">
    <span className="grid h-8 w-8 place-items-center rounded-lg bg-royal text-white"><GraduationCap size={18} /></span>
    <span className={light ? "text-white" : "text-navy dark:text-white"}>EduManage</span>
  </Link>
);
