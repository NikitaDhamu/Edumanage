import { handler, clientIp, HttpError } from "@/lib/api";
import { contactSchema } from "@/lib/validations";
import { sendEmail } from "@/lib/email";
import { rateLimit } from "@/lib/rate-limit";

export const POST = handler(async (req) => {
  if (!rateLimit(`contact:${clientIp(req)}`, 3, 10 * 60_000)) throw new HttpError(429, "Too many messages");
  const b = contactSchema.parse(await req.json());
  await sendEmail(process.env.SMTP_FROM ?? "admin@edumanage.test", `Contact form: ${b.name}`, `From: ${b.email}\n\n${b.message}`);
  return { ok: true };
});
