import { z } from "zod";
import { passwordRegex } from "@/lib/auth/password";

const password = z
  .string()
  .regex(
    passwordRegex,
    "8+ characters with upper-case, lower-case and a number",
  );

export const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
  role: z.enum(["ADMIN", "TEACHER", "STUDENT", "PARENT"]),
  remember: z.boolean().optional(),
});

// Public registration is parent-only and requires proof of a real student link.
export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().toLowerCase(),
  password,
  studentCode: z.string().trim().min(3),
  guardianPhone: z.string().trim().min(6),
});

export const forgotSchema = z.object({
  email: z.string().email().toLowerCase(),
});
export const resetSchema = z.object({ token: z.string().min(20), password });

export const studentCreateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email().toLowerCase(),
  departmentId: z.string().min(1),
  classId: z.string().min(1),
  sectionId: z.string().optional().nullable(),
  dob: z.coerce.date().optional().nullable(),
  gender: z.enum(["MALE", "FEMALE", "OTHER"]).optional().nullable(),
  guardianName: z.string().trim().max(80).optional().nullable(),
  guardianPhone: z.string().trim().max(20).optional().nullable(),
  address: z.string().trim().max(250).optional().nullable(),
});
export const studentUpdateSchema = studentCreateSchema
  .partial()
  .omit({ email: true });

export const sessionCreateSchema = z.object({
  classId: z.string().min(1),
  subjectId: z.string().optional().nullable(),
  minutes: z.number().int().min(1).max(30).default(5),
});
export const scanSchema = z.object({ payload: z.string().min(10) });

export const paymentSchema = z.object({
  studentFeeId: z.string().min(1),
  amount: z.number().positive(),
  method: z.enum(["CASH", "CARD", "UPI", "BANK_TRANSFER", "ONLINE"]),
  reference: z.string().min(8).max(80), // client-generated idempotency key
});

export const contactSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().email(),
  message: z.string().trim().min(10).max(2000),
});
