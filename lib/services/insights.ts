// Transparent, rule-based academic insights. No predictions, no automated decisions: these are flags for humans to review.
export type Insight = { level: "info" | "warning" | "positive"; message: string };

export function buildInsights(input: {
  attendancePercent: number;
  attendanceTotal: number;
  marks: { subject: string; pct: number; at: Date }[];
}): Insight[] {
  const out: Insight[] = [];
  if (input.attendanceTotal >= 5) {
    if (input.attendancePercent < 75) out.push({ level: "warning", message: `Attendance is ${input.attendancePercent}%, below the 75% guideline.` });
    else if (input.attendancePercent >= 95) out.push({ level: "positive", message: "Excellent attendance (95% or above)." });
  }
  const bySubject = new Map<string, { pct: number; at: Date }[]>();
  for (const m of input.marks) bySubject.set(m.subject, [...(bySubject.get(m.subject) ?? []), m]);
  for (const [subject, rows] of bySubject) {
    const sorted = rows.sort((a, b) => a.at.getTime() - b.at.getTime());
    if (sorted.length >= 2 && sorted[sorted.length - 1].pct <= sorted[0].pct - 10)
      out.push({ level: "warning", message: `${subject}: marks dropped by ${Math.round(sorted[0].pct - sorted[sorted.length - 1].pct)} points between exams.` });
    const latest = sorted[sorted.length - 1].pct;
    if (latest < 40) out.push({ level: "warning", message: `${subject}: latest score is ${Math.round(latest)}%, so extra support may help.` });
    if (latest >= 85) out.push({ level: "positive", message: `${subject}: strong result (${Math.round(latest)}%).` });
  }
  if (!out.length) out.push({ level: "info", message: "No flags right now. Keep up the steady progress." });
  return out;
}
