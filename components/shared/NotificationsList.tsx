"use client";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "./StatCard";
import { cn } from "@/lib/utils";

type N = { id: string; type: string; title: string; body: string; isRead: boolean; createdAt: string };

export function NotificationsList() {
  const [items, setItems] = useState<N[] | null>(null);
  const load = async () => { const r = await fetch("/api/notifications"); if (r.ok) setItems((await r.json()).notifications); };
  useEffect(() => { load(); }, []);
  const mark = async (body: object) => { await fetch("/api/notifications", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); load(); };

  if (!items) return <div className="h-24 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />;
  if (!items.length) return <EmptyState title="You're all caught up" hint="New alerts about attendance, exams, fees and announcements will appear here." />;
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><Button variant="outline" onClick={() => mark({ all: true })}>Mark all as read</Button></div>
      {items.map((n) => (
        <button key={n.id} onClick={() => !n.isRead && mark({ id: n.id })}
          className={cn("w-full rounded-xl border p-4 text-left", n.isRead ? "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900" : "border-royal/40 bg-sky-50 dark:bg-slate-800")}>
          <div className="flex items-center justify-between gap-2">
            <span className="font-semibold text-ink dark:text-slate-100">{n.title}</span>
            <span className="text-xs text-muted">{n.type.toLowerCase()} · {new Date(n.createdAt).toLocaleDateString()}</span>
          </div>
          <p className="mt-1 text-sm text-muted">{n.body}</p>
        </button>
      ))}
    </div>
  );
}
