import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

const FORBIDDEN = /pass|token|secret|hash/i;

/** Strips anything that looks like a credential before persisting. */
function scrub(meta?: Record<string, unknown>) {
  if (!meta) return undefined;
  return Object.fromEntries(Object.entries(meta).filter(([k]) => !FORBIDDEN.test(k))) as Prisma.InputJsonValue;
}

export async function audit(userId: string | null, action: string, entityType: string, entityId?: string, metadata?: Record<string, unknown>) {
  await prisma.auditLog.create({ data: { userId, action, entityType, entityId, metadata: scrub(metadata) } });
}
