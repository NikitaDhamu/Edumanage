import { cn } from "@/lib/utils";

export const Card = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-xl2 border border-slate-200/70 bg-white p-5 shadow-card dark:border-slate-700 dark:bg-slate-900", className)} {...p} />
);
export const CardTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("mb-3 text-sm font-semibold text-ink dark:text-slate-100", className)} {...p} />
);
