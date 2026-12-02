/* Demo data for EduManage. Run with: npm run db:seed  (safe to re-run: it resets all tables first). */
import { PrismaClient, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { createHash } from "crypto";

const prisma = new PrismaClient();
const DEMO_PASSWORD = "Demo@12345";
const day = 864e5;
const daysAgo = (n: number) => { const d = new Date(Date.now() - n * day); d.setHours(0, 0, 0, 0); return d; };
const daysAhead = (n: number) => new Date(Date.now() + n * day);

// Deterministic pseudo-random so demo data is the same on every machine.
let seed = 42;
const rand = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const TABLES = ["Message","Conversation","StudentIDCard","StudentCertificate","AuditLog","Document","Notification","Announcement","Timetable","AssignmentSubmission","Assignment","Payment","StudentFee","FeeStructure","ExamResult","ExamSubject","Examination","Attendance","AttendanceSession","Enrollment","ParentStudent","Parent","Student","Subject","Section","Class","Course","Teacher","Department","AcademicYear","User"];

const DEPTS = [
  { name: "Computer Science", code: "CS", subjects: ["Data Structures", "Database Systems", "Web Development", "Operating Systems"] },
  { name: "Commerce", code: "COM", subjects: ["Financial Accounting", "Business Law", "Economics", "Statistics"] },
  { name: "Science", code: "SCI", subjects: ["Physics", "Chemistry", "Mathematics", "Biology"] },
];
const TEACHERS = ["Anita Menon", "Rahul Varma", "Sneha Pillai", "Arjun Nair", "Divya Thomas"];
const STUDENTS = ["Aarav Nair","Meera Joseph","Kiran Das","Fathima Rahman","Rohan Kurian","Anjali Mathew","Vishnu Prasad","Sara George","Adithya Menon","Nimisha Raj","Joel Thomas","Lakshmi Pillai","Basil Varghese","Neha Sharma","Abhishek Kumar","Diya Suresh","Irfan Ali","Gayathri Nambiar","Mohit Verma","Teresa Antony"];

async function main() {
  await prisma.$executeRawUnsafe(`TRUNCATE TABLE ${TABLES.map((t) => `"${t}"`).join(", ")} RESTART IDENTITY CASCADE`);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const year = await prisma.academicYear.create({ data: { name: "2026-2027", startDate: new Date("2026-06-01"), endDate: new Date("2027-03-31"), isCurrent: true } });
  const admin = await prisma.user.create({ data: { email: "admin@edumanage.test", name: "Priya Admin", role: "ADMIN", passwordHash } });

  // Departments, courses, classes, sections
  const depts: any[] = []; const classes: any[] = [];
  for (const d of DEPTS) {
    const dept = await prisma.department.create({ data: { name: d.name, code: d.code, description: `${d.name} department` } });
    const course = await prisma.course.create({ data: { name: `B.${d.code} Programme`, code: `${d.code}-BP`, departmentId: dept.id, durationYears: 3 } });
    depts.push({ ...dept, subjectNames: d.subjects });
    for (const y of [1, 2]) {
      const c = await prisma.class.create({ data: { name: `${d.code} Year ${y}`, courseId: course.id, academicYearId: year.id } });
      await prisma.section.create({ data: { name: "A", classId: c.id } });
      classes.push({ ...c, dept, y });
    }
  }

  // Teachers: 0,1 → CS · 2 → Commerce · 3,4 → Science
  const teacherDept = [0, 0, 1, 2, 2];
  const teachers: any[] = [];
  for (let i = 0; i < 5; i++) {
    const user = await prisma.user.create({ data: { email: `teacher${i + 1}@edumanage.test`, name: TEACHERS[i], role: "TEACHER", passwordHash } });
    teachers.push(await prisma.teacher.create({ data: { userId: user.id, employeeCode: `EMP${String(i + 1).padStart(3, "0")}`, qualification: "M.Sc / M.Tech", departmentId: depts[teacherDept[i]].id } }));
  }
  const teacherFor = (di: number, y: number) => (di === 0 ? teachers[y - 1] : di === 1 ? teachers[2] : teachers[2 + y]);

  // Subjects (2 per class)
  const subjectsByClass = new Map<string, any[]>();
  for (const [ci, c] of classes.entries()) {
    const di = Math.floor(ci / 2); const list: any[] = [];
    for (let n = 0; n < 2; n++) {
      const s = await prisma.subject.create({ data: { name: DEPTS[di].subjects[(c.y - 1) * 2 + n], code: `${DEPTS[di].code}${c.y}0${n + 1}`, departmentId: depts[di].id, classId: c.id, teacherId: teacherFor(di, c.y).id } });
      list.push(s);
    }
    subjectsByClass.set(c.id, list);
    await prisma.class.update({ where: { id: c.id }, data: { classTeacherId: teacherFor(di, c.y).id } });
  }

  // Students (20) spread over 6 classes
  const students: any[] = [];
  for (let i = 0; i < 20; i++) {
    const c = classes[i % 6]; const di = Math.floor((i % 6) / 2);
    const user = await prisma.user.create({ data: { email: `student${i + 1}@edumanage.test`, name: STUDENTS[i], role: "STUDENT", passwordHash } });
    const s = await prisma.student.create({
      data: {
        userId: user.id, studentCode: `STU2026${String(i + 1).padStart(4, "0")}`, gender: i % 2 ? "FEMALE" : "MALE", dob: new Date(2005 + (i % 3), i % 12, 10 + (i % 15)),
        guardianName: `Guardian of ${STUDENTS[i].split(" ")[0]}`, guardianPhone: `+91 98765 ${String(10000 + i)}`, address: "Kottayam, Kerala",
        admissionDate: daysAgo(10 + i * 12), departmentId: depts[di].id, classId: c.id,
        sectionId: (await prisma.section.findFirst({ where: { classId: c.id } }))!.id,
      },
    });
    await prisma.enrollment.create({ data: { studentId: s.id, classId: c.id, academicYearId: year.id } });
    await prisma.studentIDCard.create({ data: { studentId: s.id, cardNo: `ID-${s.studentCode}`, validUntil: new Date("2027-03-31") } });
    students.push(s);
  }

  // Parents (5), each linked to two students
  const parents: any[] = [];
  for (let j = 0; j < 5; j++) {
    const user = await prisma.user.create({ data: { email: `parent${j + 1}@edumanage.test`, name: `Parent ${j + 1} Family`, role: "PARENT", passwordHash } });
    const p = await prisma.parent.create({ data: { userId: user.id, occupation: "Business" } });
    for (const idx of [j, j + 10]) await prisma.parentStudent.create({ data: { parentId: p.id, studentId: students[idx].id, relation: "Parent", verified: true } });
    parents.push(p);
  }

  // Timetable: one distinct hour per class, so no teacher or room can clash.
  for (const [ci, c] of classes.entries()) {
    const subs = subjectsByClass.get(c.id)!;
    for (let d = 1; d <= 5; d++) {
      const s = subs[d % 2];
      await prisma.timetable.create({ data: { classId: c.id, subjectId: s.id, teacherId: s.teacherId, dayOfWeek: d, startTime: `${9 + ci}:00`, endTime: `${9 + ci}:50`, room: `R-${101 + ci}` } });
    }
  }

  // Attendance: 8 past days, one session per class per day
  const tokenHash = createHash("sha256").update("seed").digest("hex");
  for (const [ci, c] of classes.entries()) {
    const classStudents = students.filter((_, i) => i % 6 === ci);
    const sub = subjectsByClass.get(c.id)![0];
    for (let off = 1; off <= 8; off++) {
      const date = daysAgo(off);
      const session = await prisma.attendanceSession.create({ data: { classId: c.id, subjectId: sub.id, teacherId: sub.teacherId, date, startsAt: date, expiresAt: new Date(date.getTime() + 5 * 60_000), tokenHash, isOpen: false } });
      await prisma.attendance.createMany({
        data: classStudents.map((s) => {
          const low = students.indexOf(s) % 7 === 0; // a few students with weaker attendance
          const r = rand();
          const status = r < (low ? 0.55 : 0.86) ? "PRESENT" : r < (low ? 0.65 : 0.93) ? "LATE" : "ABSENT";
          return { studentId: s.id, sessionId: session.id, status: status as any, method: (rand() < 0.5 ? "QR" : "MANUAL") as any };
        }),
      });
    }
  }

  // Exams: two published (unit test, mid-term) and one upcoming
  const grade = (m: number, max: number) => { const p = (m / max) * 100; return p >= 90 ? "A+" : p >= 80 ? "A" : p >= 70 ? "B+" : p >= 60 ? "B" : p >= 50 ? "C" : p >= 35 ? "D" : "F"; };
  for (const c of classes) {
    const subs = subjectsByClass.get(c.id)!;
    const defs = [
      { name: "Unit Test 1", type: "UNIT_TEST", start: -45, published: true, max: 50 },
      { name: "Mid-Term", type: "MID_TERM", start: -15, published: true, max: 100 },
      { name: "Final Examination", type: "FINAL", start: 30, published: false, max: 100 },
    ] as const;
    for (const d of defs) {
      const exam = await prisma.examination.create({ data: { name: d.name, type: d.type as any, classId: c.id, academicYearId: year.id, startDate: daysAhead(d.start), endDate: daysAhead(d.start + 5), isPublished: d.published } });
      for (const s of subs) {
        const es = await prisma.examSubject.create({ data: { examinationId: exam.id, subjectId: s.id, examDate: daysAhead(d.start + 1), maxMarks: d.max, passMarks: Math.round(d.max * 0.35) } });
        if (!d.published) continue;
        for (const st of students.filter((x) => x.classId === c.id)) {
          const ability = 55 + ((students.indexOf(st) * 13) % 40); // 55–94
          const drop = d.name === "Mid-Term" && students.indexOf(st) % 5 === 3 ? 18 : 0; // a few students decline
          const pct = Math.max(20, Math.min(99, ability - drop + (rand() * 10 - 5)));
          const marks = Math.round((pct / 100) * d.max);
          await prisma.examResult.create({ data: { examSubjectId: es.id, studentId: st.id, marks, grade: grade(marks, d.max), enteredById: s.teacherId } });
        }
      }
    }
  }

  // Fees and payments
  let receipt = 1;
  for (const [di, d] of depts.entries()) {
    const fs = await prisma.feeStructure.create({ data: { name: "Tuition: Term 1", amount: new Prisma.Decimal(25000 + di * 2500), dueDate: daysAhead(20), departmentId: d.id, academicYearId: year.id } });
    for (const [i, s] of students.entries()) {
      if (s.departmentId !== d.id) continue;
      const due = 25000 + di * 2500;
      const mode = i % 4; // 0 paid · 1 partial · 2 pending · 3 overdue
      const paid = mode === 0 ? due : mode === 1 ? Math.round(due / 2) : 0;
      const status = mode === 0 ? "PAID" : mode === 1 ? "PARTIAL" : mode === 2 ? "PENDING" : "OVERDUE";
      const sf = await prisma.studentFee.create({ data: { studentId: s.id, feeStructureId: fs.id, amountDue: new Prisma.Decimal(due), amountPaid: new Prisma.Decimal(paid), status: status as any, dueDate: mode === 3 ? daysAgo(10) : daysAhead(20) } });
      if (paid > 0) await prisma.payment.create({ data: { studentFeeId: sf.id, amount: new Prisma.Decimal(paid), method: (["CASH", "UPI", "CARD", "BANK_TRANSFER"] as const)[i % 4], reference: `SEED-PAY-${i + 1}`, receiptNo: `RCP-2026-${String(receipt++).padStart(6, "0")}`, paidAt: daysAgo(3 + i), recordedById: admin.id } });
    }
  }

  // Assignments + submissions
  for (const c of classes) {
    const sub = subjectsByClass.get(c.id)![0];
    const a = await prisma.assignment.create({ data: { title: `${sub.name}: Practice set 1`, description: "Complete all questions and submit before the deadline.", classId: c.id, subjectId: sub.id, teacherId: sub.teacherId, dueDate: daysAhead(7), maxMarks: 20 } });
    const mine = students.filter((s) => s.classId === c.id);
    if (mine[0]) await prisma.assignmentSubmission.create({ data: { assignmentId: a.id, studentId: mine[0].id, content: "Submitted answers attached.", status: "GRADED", marks: 17, feedback: "Good work. Review question 4." } });
  }

  // Announcements & notifications
  await prisma.announcement.createMany({ data: [
    { title: "Term 1 fee due date", body: "Please clear Term 1 tuition fees before the due date shown in your fee page.", audience: "ALL", authorId: admin.id, expiresAt: daysAhead(20) },
    { title: "Staff meeting on Friday", body: "All teachers: meeting at 3 PM in the seminar hall.", audience: "TEACHERS", authorId: admin.id },
    { title: "Mid-term results published", body: "Results are now visible in your dashboard.", audience: "STUDENTS", authorId: admin.id },
  ] });
  const everyone = await prisma.user.findMany({ select: { id: true, role: true } });
  await prisma.notification.createMany({ data: everyone.map((u) => ({ userId: u.id, type: "SYSTEM" as const, title: "Welcome to EduManage", body: "Your account is ready. Explore your dashboard." })) });
  await prisma.notification.createMany({ data: students.map((s) => ({ userId: s.userId, type: "RESULT" as const, title: "Mid-term results published", body: "Open your dashboard to see subject-wise marks." })) });

  // Certificate + conversation
  await prisma.studentCertificate.create({ data: { studentId: students[1].id, type: "EXCELLENCE", title: "Academic Excellence Award", certificateNo: "CERT-2026-0001", signatory: "Principal", issuedById: admin.id } });
  const conv = await prisma.conversation.create({ data: { studentId: students[0].id, teacherId: teachers[0].id, parentId: parents[0].id } });
  await prisma.message.createMany({ data: [
    { conversationId: conv.id, senderId: (await prisma.parent.findUnique({ where: { id: parents[0].id } }))!.userId, body: "Hello, how is Aarav doing in Data Structures?" },
    { conversationId: conv.id, senderId: (await prisma.teacher.findUnique({ where: { id: teachers[0].id } }))!.userId, body: "He is doing well. Please encourage him to finish the practice set." },
  ] });

  console.log("Seed complete. Demo password for all accounts:", DEMO_PASSWORD);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
