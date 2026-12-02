"use client";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Theme is a pure UI preference, so localStorage is appropriate here. All application data lives in PostgreSQL.
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("theme", next ? "dark" : "light"); } catch {}
  };
  return (
    <button onClick={toggle} aria-label="Toggle dark mode" className="grid h-9 w-9 place-items-center rounded-lg text-muted hover:bg-slate-100 dark:hover:bg-slate-800">
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
