import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(({ className, ...p }, ref) => (
  <input
    ref={ref}
    className={cn(
      "h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-ink placeholder:text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-royal dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100",
      className
    )}
    {...p}
  />
));
Input.displayName = "Input";

export const Label = (p: React.LabelHTMLAttributes<HTMLLabelElement>) => (
  <label className="mb-1 block text-sm font-medium text-ink dark:text-slate-200" {...p} />
);

export const Select = ({ className, ...p }: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select
    className={cn("h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-ink dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100", className)}
    {...p}
  />
);
