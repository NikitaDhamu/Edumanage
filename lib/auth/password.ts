import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "crypto";

export const hashPassword = (pw: string) => bcrypt.hash(pw, 12);
export const verifyPassword = (pw: string, hash: string) => bcrypt.compare(pw, hash);
export const sha256 = (s: string) => createHash("sha256").update(s).digest("hex");
export const randomToken = (bytes = 32) => randomBytes(bytes).toString("hex");

/** Password policy shared by register / reset / admin-created accounts. */
export const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,72}$/;
export const generateTempPassword = () => `Em-${randomBytes(6).toString("base64url")}9`;
