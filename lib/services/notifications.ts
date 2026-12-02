import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

export const notify = (userId: string, type: NotificationType, title: string, body: string, link?: string) =>
  prisma.notification.create({ data: { userId, type, title, body, link } });
