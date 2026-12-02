import { prisma } from "@/lib/prisma";
import { handler, requireUser, HttpError } from "@/lib/api";
import { studentCreateSchema } from "@/lib/validations";
import { generateTempPassword, hashPassword } from "@/lib/auth/password";
import { audit } from "@/lib/services/audit";

export const GET = handler(async (req) => {
  const me = await requireUser("student:list");
  const q = new URL(req.url).searchParams.get("q")?.trim();
  // Teachers only see students in classes they are timetabled for.
  let classFilter: { classId: { in: string[] } } | undefined;
  if (me.role === "TEACHER") {
    const t = await prisma.teacher.findUnique({ where: { userId: me.id }, include: { timetable: { select: { classId: true } } } });
    classFilter = { classId: { in: [...new Set(t?.timetable.map((x) => x.classId) ?? [])] } };
  }
  const students = await prisma.student.findMany({
    where: {
      ...classFilter,
      isActive: true,
      ...(q ? { OR: [{ studentCode: { contains: q, mode: "insensitive" } }, { user: { name: { contains: q, mode: "insensitive" } } }] } : {}),
    },
    include: { user: { select: { name: true, email: true } }, class: { select: { name: true } }, department: { select: { name: true } } },
    orderBy: { studentCode: "asc" },
    take: 100,
  });
  return { students };
});

export const POST = handler(async (req) => {
  const me = await requireUser("student:create");
  const b = studentCreateSchema.parse(await req.json());
  if (await prisma.user.findUnique({ where: { email: b.email } })) throw new HttpError(409, "A user with this email already exists");

  const tempPassword = generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);

  const student = await prisma.$transaction(async (tx) => {
    const year = new Date().getFullYear();
    const last = await tx.student.findFirst({ where: { studentCode: { startsWith: `STU${year}` } }, orderBy: { studentCode: "desc" } });
    const next = last ? Number(last.studentCode.slice(-4)) + 1 : 1;
    const klass = await tx.class.findUnique({ where: { id: b.classId }, select: { academicYearId: true } });
    if (!klass) throw new HttpError(400, "Class not found");
    const user = await tx.user.create({ data: { email: b.email, name: b.name, role: "STUDENT", passwordHash } });
    const s = await tx.student.create({
      data: {
        userId: user.id,
        studentCode: `STU${year}${String(next).padStart(4, "0")}`,
        departmentId: b.departmentId,
        classId: b.classId,
        sectionId: b.sectionId || null,
        dob: b.dob ?? null,
        gender: b.gender ?? null,
        guardianName: b.guardianName ?? null,
        guardianPhone: b.guardianPhone ?? null,
        address: b.address ?? null,
      },
    });
    await tx.enrollment.create({ data: { studentId: s.id, classId: b.classId, academicYearId: klass.academicYearId } });
    return s;
  });
  await audit(me.id, "STUDENT_CREATED", "Student", student.id, { studentCode: student.studentCode });
  // The temporary password is shown once to the admin and is never stored in plain text or in the audit log.
  return Response.json({ student, tempPassword }, { status: 201 });
});
