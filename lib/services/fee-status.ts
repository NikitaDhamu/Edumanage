export function feeStatus(due: number, paid: number, dueDate: Date) {
  if (paid >= due) return "PAID" as const;
  if (dueDate < new Date()) return "OVERDUE" as const;
  return paid > 0 ? ("PARTIAL" as const) : ("PENDING" as const);
}
