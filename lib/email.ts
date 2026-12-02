import nodemailer from "nodemailer";

/** Sends via SMTP when configured; otherwise prints to the server console (safe dev fallback). */
export async function sendEmail(to: string, subject: string, text: string) {
  if (!process.env.SMTP_HOST) {
    console.log(`\n[email:dev-fallback] To: ${to}\nSubject: ${subject}\n${text}\n`);
    return;
  }
  const t = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  await t.sendMail({ from: process.env.SMTP_FROM, to, subject, text });
}
