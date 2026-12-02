import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({ label, value, hint, tone = "default" }: { label: string; value: string | number; hint?: string; tone?: "default" | "good" | "warn" | "bad" }) {
  return (
    <Card>
      <p className="text-sm text-muted">{label}</p>
      <p className={cn("mt-1 text-2xl font-bold text-navy dark:text-white", tone === "good" && "text-success", tone === "warn" && "text-warning", tone === "bad" && "text-danger")}>{value}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </Card>
  );
}

export const PageHeader = ({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-2xl font-bold text-navy dark:text-white">{title}</h1>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="rounded-xl border border-dashed border-slate-300 p-8 text-center dark:border-slate-700">
    <p className="font-semibold text-ink dark:text-slate-100">{title}</p>
    {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
  </div>
);
