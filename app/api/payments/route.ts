import { handler, requireUser } from "@/lib/api";
import { paymentSchema } from "@/lib/validations";
import { recordPayment } from "@/lib/services/payments";

export const POST = handler(async (req) => {
  const me = await requireUser("payment:record");
  const b = paymentSchema.parse(await req.json());
  const payment = await recordPayment(b, me.id);
  return Response.json({ receiptNo: payment.receiptNo }, { status: 201 });
});
