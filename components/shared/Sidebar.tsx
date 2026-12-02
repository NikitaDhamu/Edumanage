"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Icons from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import type { NavItem } from "@/lib/nav";

export function Sidebar({ items, homeHref }: { items: NavItem[]; homeHref: string }) {
  const path = usePathname();
  return (
    <aside className="hidden w-60 shrink-0 flex-col bg-navy p-4 md:flex">
      <div className="mb-8 px-2"><Logo href={homeHref} light /></div>
      <nav className="flex flex-col gap-1">
        {items.map((i) => {
          const Icon = (Icons as any)[i.icon] ?? Icons.Circle;
          const active = i.href === homeHref ? path === i.href : path.startsWith(i.href);
          return (
            <Link key={i.href} href={i.href}
              className={cn("flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active ? "bg-royal text-white" : "text-blue-100/80 hover:bg-white/10 hover:text-white")}>
              <Icon size={18} /> {i.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

export function MobileNav({ items, homeHref }: { items: NavItem[]; homeHref: string }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto bg-navy p-2 md:hidden">
      {items.map((i) => (
        <Link key={i.href} href={i.href}
          className={cn("whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium",
            (i.href === homeHref ? path === i.href : path.startsWith(i.href)) ? "bg-royal text-white" : "text-blue-100/80")}>
          {i.label}
        </Link>
      ))}
    </nav>
  );
}
