"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Search } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";

type Result = { type: string; title: string; href?: string };

export function Topbar({ name, role }: { name: string; role: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Result[]>([]);

  async function search(v: string) {
    setQ(v);
    if (v.trim().length < 2) return setResults([]);
    const r = await fetch(`/api/search?q=${encodeURIComponent(v)}`);
    if (r.ok) setResults((await r.json()).results);
  }
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <header className="flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4 dark:border-slate-700 dark:bg-slate-900">
      <div className="relative max-w-md flex-1">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
        />
        <input
          value={q}
          onChange={(e) => search(e.target.value)}
          placeholder="Search students, classes, receipts…"
          aria-label="Global search"
          className="h-9 w-full rounded-lg border border-slate-200 bg-surface pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        {results.length > 0 && (
          <ul className="absolute z-20 mt-1 max-h-72 w-full overflow-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
            {results.map((r, i) => (
              <li key={i}>
                <button
                  onClick={() => {
                    setResults([]);
                    setQ("");
                    if (r.href) router.push(r.href);
                  }}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span>{r.title}</span>
                  <span className="text-xs text-muted">{r.type}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />
        <div className="hidden text-right text-xs leading-tight sm:block">
          <div className="font-semibold text-ink dark:text-slate-100">
            {name}
          </div>
          <div className="text-muted">
            {role === "ADMIN"
              ? "Management"
              : role.charAt(0) + role.slice(1).toLowerCase()}
          </div>
        </div>
        <button
          onClick={logout}
          aria-label="Log out"
          className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
