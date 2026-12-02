"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

export function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(f) });
    setBusy(false);
    if (r.ok) { toast.success("Message sent. We'll reply by email."); setF({ name: "", email: "", message: "" }); }
    else toast.error("Please check your details and try again.");
  }
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div><Label htmlFor="cn">Name</Label><Input id="cn" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required /></div>
        <div><Label htmlFor="ce">Email</Label><Input id="ce" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></div>
      </div>
      <div><Label htmlFor="cm">How can we help?</Label>
        <textarea id="cm" rows={4} minLength={10} required value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} className="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-slate-800" /></div>
      <Button disabled={busy}>{busy ? "Sending…" : "Send message"}</Button>
    </form>
  );
}
