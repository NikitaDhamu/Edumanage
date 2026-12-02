"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";

type Opt = { id: string; name: string; departmentId?: string };

export function StudentForm({ departments, classes }: { departments: Opt[]; classes: Opt[] }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", departmentId: departments[0]?.id ?? "", classId: "", gender: "", guardianName: "", guardianPhone: "", address: "" });
  const [created, setCreated] = useState<{ code: string; pw: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f, v: string) => setF((p) => ({ ...p, [k]: v }));
  const classOptions = classes.filter((c) => c.departmentId === f.departmentId);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = await fetch("/api/students", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, gender: f.gender || null }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return toast.error((d.issues && Object.values(d.issues).flat()[0]) || d.error);
    setCreated({ code: d.student.studentCode, pw: d.tempPassword });
    toast.success("Student created");
    router.refresh();
  }

  if (created)
    return (
      <div className="space-y-3 rounded-xl border border-success/40 bg-green-50 p-5 text-sm dark:bg-slate-800">
        <p className="font-semibold">Student created: {created.code}</p>
        <p>Temporary password (shown once, share it securely): <code className="rounded bg-white px-2 py-1 dark:bg-slate-900">{created.pw}</code></p>
        <Button variant="outline" onClick={() => setCreated(null)}>Add another student</Button>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
      <div><Label htmlFor="n">Full name</Label><Input id="n" value={f.name} onChange={(e) => set("name", e.target.value)} required /></div>
      <div><Label htmlFor="e">Email</Label><Input id="e" type="email" value={f.email} onChange={(e) => set("email", e.target.value)} required /></div>
      <div><Label htmlFor="d">Department</Label><Select id="d" value={f.departmentId} onChange={(e) => { set("departmentId", e.target.value); set("classId", ""); }}>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</Select></div>
      <div><Label htmlFor="c">Class</Label><Select id="c" value={f.classId} onChange={(e) => set("classId", e.target.value)} required><option value="">Select a class</option>{classOptions.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
      <div><Label htmlFor="g">Gender</Label><Select id="g" value={f.gender} onChange={(e) => set("gender", e.target.value)}><option value="">Not specified</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></Select></div>
      <div><Label htmlFor="gn">Guardian name</Label><Input id="gn" value={f.guardianName} onChange={(e) => set("guardianName", e.target.value)} /></div>
      <div><Label htmlFor="gp">Guardian phone</Label><Input id="gp" value={f.guardianPhone} onChange={(e) => set("guardianPhone", e.target.value)} /></div>
      <div><Label htmlFor="a">Address</Label><Input id="a" value={f.address} onChange={(e) => set("address", e.target.value)} /></div>
      <div className="sm:col-span-2"><Button disabled={busy}>{busy ? "Saving…" : "Save student"}</Button></div>
    </form>
  );
}
