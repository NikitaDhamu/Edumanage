"use client";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function QrScanner() {
  const [running, setRunning] = useState(false);
  const [manual, setManual] = useState("");
  const scanner = useRef<any>(null);
  const done = useRef(false);

  async function submit(payload: string) {
    if (done.current) return;
    done.current = true;
    const r = await fetch("/api/attendance/scan", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ payload }) });
    const d = await r.json();
    r.ok ? toast.success(d.message) : toast.error(d.error ?? "Scan failed");
    await stop();
    setTimeout(() => (done.current = false), 1500);
  }

  async function start() {
    const { Html5Qrcode } = await import("html5-qrcode");
    scanner.current = new Html5Qrcode("qr-reader");
    setRunning(true);
    try {
      await scanner.current.start({ facingMode: "environment" }, { fps: 10, qrbox: 240 }, (text: string) => submit(text), () => {});
    } catch { toast.error("Camera unavailable. Paste the code below instead."); setRunning(false); }
  }
  async function stop() {
    try { await scanner.current?.stop(); scanner.current?.clear(); } catch {}
    setRunning(false);
  }
  useEffect(() => () => { stop(); }, []); // eslint-disable-line

  return (
    <div className="space-y-4">
      <div id="qr-reader" className="mx-auto max-w-sm overflow-hidden rounded-xl" />
      {!running ? <Button onClick={start}>Open camera</Button> : <Button variant="outline" onClick={stop}>Stop camera</Button>}
      <div className="max-w-sm space-y-2 pt-4">
        <p className="text-sm text-muted">Camera not working? Paste the code your teacher shows.</p>
        <Input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Session code" />
        <Button variant="outline" onClick={() => manual && submit(manual.trim())}>Submit code</Button>
      </div>
    </div>
  );
}
