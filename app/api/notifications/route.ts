import { prisma } from "@/lib/prisma";
import { handler, requireUser } from "@/lib/api";
import { z } from "zod";

export const GET = handler(async () => {
  const me = await requireUser();
  const notifications = await prisma.notification.findMany({ where: { userId: me.id }, orderBy: { createdAt: "desc" }, take: 100 });
  return { notifications, unread: notifications.filter((n) => !n.isRead).length };
});

// Body: { id } marks one as read, { all: true } marks everything. Always scoped to the caller's own notifications.
export const PATCH = handler(async (req) => {
  const me = await requireUser();
  const b = z.object({ id: z.string().optional(), all: z.boolean().optional() }).parse(await req.json());
  await prisma.notification.updateMany({ where: { userId: me.id, isRead: false, ...(b.all ? {} : { id: b.id }) }, data: { isRead: true } });
  return { ok: true };
});
