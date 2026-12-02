# EduManage: Smart Student Management System

*One Platform. Smarter Education. Better Management.*

A Next.js 14 (App Router) + TypeScript + Tailwind + Prisma + PostgreSQL platform for schools and colleges, with separate dashboards for **Admin, Teacher, Student and Parent**.

> **Status: working foundation (Phases 1 to 2 complete, key slices of 3 to 6).** See [`docs/ROADMAP.md`](docs/ROADMAP.md) for exactly what is built and what is next. This project was generated without network access, so run the checks in step 6 first and fix any small typing issues they report.

## 1. Prerequisites
- Node.js 18.18+ (20 LTS recommended)
- PostgreSQL 14+ (local install, Docker, or a managed DB such as Neon/Supabase)
- VS Code (recommended extensions are suggested automatically on open)

## 2. Setup
```bash
cd edumanage
npm install
cp .env.example .env        # then edit DATABASE_URL and AUTH_SECRET
```
Generate a secret: `openssl rand -base64 48`

Quick local Postgres with Docker:
```bash
docker run --name edumanage-db -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=edumanage -p 5432:5432 -d postgres:16
```

## 3. Database
```bash
npx prisma migrate dev --name init   # creates tables and the first migration (commit prisma/migrations)
npm run db:seed                      # demo data (re-runnable, resets all tables)
```

## 4. Run
```bash
npm run dev      # http://localhost:3000
```

## 5. Demo accounts (development only)
All demo accounts use the password **`Demo@12345`**.

| Role | Email |
|---|---|
| Admin | admin@edumanage.test |
| Teacher | teacher1@edumanage.test … teacher5@edumanage.test |
| Student | student1@edumanage.test … student20@edumanage.test |
| Parent | parent1@edumanage.test … parent5@edumanage.test |

Parent registration demo: student `STU20260001` with guardian phone `+91 98765 10000` (student *n* has phone `+91 98765 1000(n-1)`).
**Never run the seed against a production database, and change or remove demo accounts before going live.**

## 6. Verify
```bash
npm run typecheck   # TypeScript
npm run lint
npm test            # unit tests: grades, fee status, insights, permissions, session tokens
npm run build
```

## 7. What you can try right now
1. `/` landing page (live stats come from the database).
2. Log in as **admin**: dashboard charts use real data; add a student (shows a one-time temporary password); record a payment on `/admin/fees`.
3. Log in as **teacher1**: `/teacher/attendance`, pick a class, generate a QR code, watch live counts.
4. In another browser, log in as **student1** (class CS Year 1): `/student/scan`, scan the QR (or paste the code). A second scan is rejected as a duplicate.
5. Log in as **parent1**: see linked children only. Try opening `/admin` and you are redirected.

## 8. Architecture
```
app/            routes: (auth), admin, teacher, student, parent, notifications, api/*
components/     ui (primitives), shared (shell, sidebar, topbar), charts, forms, attendance, payments
lib/auth        password hashing, JWT session (jose), cookie helpers, edge-safe token module
lib/permissions role → action matrix (server-side only)
lib/services    attendance (QR), payments (idempotent), grades, insights, audit, notifications, timetable
lib/validations Zod schemas
prisma/         schema.prisma (31 models), seed.ts
middleware.ts   route protection by role + same-origin check for API writes
tests/          vitest unit tests
```

## 9. Security design (what is already enforced)
- Passwords hashed with bcrypt (cost 12); strong-password policy.
- HttpOnly, SameSite=Lax, Secure-in-production session cookie. The user is re-loaded from the DB on every request, so deactivation and logout take effect immediately (`tokenVersion`).
- Public registration can only create **PARENT** accounts, linked after verifying student ID + guardian phone. Admins are created only via seed/admin tooling.
- Role is read from the server-side session, never from the client. `middleware.ts` guards pages; every API handler re-checks permissions.
- Teachers only see students/classes on their own timetable; students/parents only see their own (or verified children's) data.
- QR attendance: random token per session, only its SHA-256 stored, constant-time compare, expiry window, enrolment check, unique `(studentId, sessionId)` constraint.
- Payments: DB transaction, balance check, unique `reference` (idempotency key) and unique receipt number.
- Audit log scrubs keys that look like passwords/tokens. Rate limits on login, register, forgot-password, contact and scan.
- Forgot-password never reveals whether an email exists; reset tokens are stored hashed and expire in 30 minutes.

**Known limitations:** the rate limiter is in-memory (use Redis/Upstash when running several instances); file uploads, PDF exports and the payment gateway are not built yet (see roadmap).

## 10. Production deployment (e.g. Vercel + managed Postgres)
1. Create a managed PostgreSQL database (Neon, Supabase, RDS…) and copy its connection string.
2. Set environment variables on the host: `DATABASE_URL`, `AUTH_SECRET`, `APP_URL`, SMTP settings.
3. Run migrations once: `npx prisma migrate deploy`.
4. Build command: `npm run build` · Start: `npm start`.
5. Do **not** run `db:seed` in production. Create the first admin with a one-off script or SQL insert using a bcrypt hash.
6. Local file storage will not persist on serverless hosts: switch uploads to S3-compatible storage before enabling documents.

## 11. Scripts
`dev` · `build` · `start` · `lint` · `typecheck` · `test` · `db:migrate` · `db:deploy` · `db:push` · `db:seed` · `db:reset` · `db:studio`
