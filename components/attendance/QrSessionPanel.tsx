"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/input";

type Opt = { id: string; name: string };

export function QrSessionPanel({ classes, subjects }: { classes: Opt[]; subjects: (Opt & { classId: string | null })[] }) {
  const [classId, setClassId] = useState(classes[0]?.id ?? "");
  const [subjectId, setSubjectId] = useState("");
  const [minutes, setMinutes] = useState(5);
  const [session, setSession] = useState<{ sessionId: string; qr: string; expiresAt: string } | null>(null);
  const [live, setLive] = useState<{ present: number; enrolled: number; isOpen: boolean } | null>(null);

  async function start() {
    const r = await fetch("/api/attendance/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ classId, subjectId: subjectId || null, minutes }) });
    const d = await r.json();
    if (!r.ok) return toast.error(d.error ?? "Could not start session");
    setSession(d);
  }

  useEffect(() => {
    if (!session) return;
    const tick = async () => { const r = await fetch(`/api/attendance/sessions/${session.sessionId}`); if (r.ok) setLive(await r.json()); };
    tick();
    const t = setInterval(tick, 4000);
    return () => clearInterval(t);
  }, [session]);

  if (!classes.length) return <p className="text-sm text-muted">You have no classes on your timetable yet.</p>;
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardTitle>Start a session</CardTitle>
        <div className="space-y-4">
          <div><Label htmlFor="cl">Class</Label><Select id="cl" value={classId} onChange={(e) => setClassId(e.target.value)}>{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div><Label htmlFor="sb">Subject</Label><Select id="sb" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}><option value="">Any</option>{subjects.filter((s) => s.classId === classId).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></div>
          <div><Label htmlFor="mn">Valid for (minutes)</Label><Select id="mn" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}>{[2, 5, 10, 15].map((m) => <option key={m} value={m}>{m}</option>)}</Select></div>
          <Button onClick={start}>Generate QR code</Button>
        </div>
      </Card>
      <Card className="text-center">
        <CardTitle>Live attendance</CardTitle>
        {session ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={session.qr} alt="Attendance QR code" className="mx-auto h-64 w-64" />
            <p className="mt-2 text-sm text-muted">Expires {new Date(session.expiresAt).toLocaleTimeString()}</p>
            {live && <p className="mt-3 text-3xl font-bold text-navy dark:text-white">{live.present}<span className="text-base font-medium text-muted"> / {live.enrolled} present</span></p>}
            {live && !live.isOpen && <p className="mt-1 text-sm text-warning">Session closed</p>}
          </>
        ) : <p className="py-16 text-sm text-muted">Generate a code to show it to the class.</p>}
      </Card>
    </div>
  );
}
