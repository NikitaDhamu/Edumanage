import { prisma } from "@/lib/prisma";

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** True when the teacher, or the room, is already booked in an overlapping slot on that day. */
export async function hasTimetableConflict(slot: { dayOfWeek: number; startTime: string; endTime: string; teacherId: string; room?: string | null; ignoreId?: string }) {
  const same = await prisma.timetable.findMany({
    where: {
      dayOfWeek: slot.dayOfWeek,
      OR: [{ teacherId: slot.teacherId }, ...(slot.room ? [{ room: slot.room }] : [])],
      ...(slot.ignoreId ? { NOT: { id: slot.ignoreId } } : {}),
    },
  });
  const s = toMin(slot.startTime);
  const e = toMin(slot.endTime);
  return same.some((x) => s < toMin(x.endTime) && toMin(x.startTime) < e);
}
