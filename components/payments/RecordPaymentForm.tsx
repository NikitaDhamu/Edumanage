"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";

export function RecordPaymentForm({ studentFeeId, outstanding }: { studentFeeId: string; outstanding: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState(outstanding);
  const [method, setMethod] = useState("CASH");
  // One idempotency key per form instance, so a double click can never create two payments.
  const [reference] = useState(() => `PAY-${crypto.randomUUID()}`);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    const r = await fetch("/api/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentFeeId, amount, method, reference }) });
    const d = await r.json();
    setBusy(false);
    if (!r.ok) return toast.error(d.error ?? "Payment failed");
    toast.success(`Recorded. Receipt ${d.receiptNo}`);
    setOpen(false);
    router.refresh();
  }

  if (!open) return <Button variant="outline" className="h-8 px-3" onClick={() => setOpen(true)}>Record payment</Button>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input type="number" min={1} max={outstanding} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="h-8 w-28" aria-label="Amount" />
      <Select value={method} onChange={(e) => setMethod(e.target.value)} className="h-8 w-36" aria-label="Method">{["CASH", "CARD", "UPI", "BANK_TRANSFER", "ONLINE"].map((m) => <option key={m}>{m}</option>)}</Select>
      <Button className="h-8 px-3" onClick={submit} disabled={busy}>Save</Button>
      <Button variant="ghost" className="h-8 px-3" onClick={() => setOpen(false)}>Cancel</Button>
    </div>
  );
}
