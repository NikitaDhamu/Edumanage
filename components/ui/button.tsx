import * as React from "react";
import { cn } from "@/lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "outline" | "ghost" | "danger" };

export const Button = React.forwardRef<HTMLButtonElement, Props>(({ className, variant = "primary", ...p }, ref) => (
  <button
    ref={ref}
    className={cn(
      "inline-flex h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-royal disabled:cursor-not-allowed disabled:opacity-50",
      variant === "primary" && "bg-royal text-white hover:bg-blue-700",
      variant === "outline" && "border border-slate-300 bg-white text-ink hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100",
      variant === "ghost" && "text-ink hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800",
      variant === "danger" && "bg-danger text-white hover:bg-red-600",
      className
    )}
    {...p}
  />
));
Button.displayName = "Button";
