import { prisma } from "@/lib/prisma";
import { HttpError } from "@/lib/api";
import { Prisma } from "@prisma/client";
import { audit } from "./audit";
import { feeStatus } from "./fee-status";

export { feeStatus };

/** Records a payment atomically. `reference` is an idempotency key: a replay returns 409 instead of double-charging. */
export async function recordPayment(
  input: { studentFeeId: string; amount: number; method: "CASH" | "CARD" | "UPI" | "BANK_TRANSFER" | "ONLINE"; reference: string },
  actorId: string
) {
  try {
    const payment = await prisma.$transaction(async (tx) => {
      const fee = await tx.studentFee.findUnique({ where: { id: input.studentFeeId }, include: { student: { select: { userId: true } } } });
      if (!fee) throw new HttpError(404, "Fee record not found");

      const due = Number(fee.amountDue);
      const paid = Number(fee.amountPaid);
      if (input.amount > due - paid + 1e-9) throw new HttpError(400, "Amount exceeds the outstanding balance");

      const count = await tx.payment.count();
      const p = await tx.payment.create({
        data: {
          studentFeeId: fee.id,
          amount: new Prisma.Decimal(input.amount),
          method: input.method,
          reference: input.reference,
          receiptNo: `RCP-${new Date().getFullYear()}-${String(count + 1).padStart(6, "0")}`,
          recordedById: actorId,
        },
      });
      const newPaid = paid + input.amount;
      await tx.studentFee.update({
        where: { id: fee.id },
        data: { amountPaid: new Prisma.Decimal(newPaid), status: feeStatus(due, newPaid, fee.dueDate) },
      });
      await tx.notification.create({
        data: {
          userId: fee.student.userId,
          type: "PAYMENT",
          title: "Payment received",
          body: `We received ₹${input.amount.toLocaleString("en-IN")}. Receipt ${p.receiptNo}.`,
        },
      });
      return p;
    });
    await audit(actorId, "PAYMENT_RECORDED", "Payment", payment.id, { amount: input.amount, method: input.method });
    return payment;
  } catch (e: any) {
    if (e?.code === "P2002") throw new HttpError(409, "This payment was already recorded or the receipt number collided. Retry with the same reference.");
    throw e;
  }
}
