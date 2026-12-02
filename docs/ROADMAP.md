# EduManage roadmap

Legend: ✅ built · 🟡 partly built · ⬜ not started. Follow the phases in order; each one lists where the code should go.

| Phase | Scope | Status |
|---|---|---|
| 1 | Setup, design system, landing page, auth (login, logout, parent register, forgot/reset, RBAC, middleware) | ✅ |
| 2 | Prisma schema (31 models), seed, role dashboards with real data and charts | ✅ |
| 3 | Student / teacher / class / department management | 🟡 Students: list, search, create (API + UI), update/deactivate (API). ⬜ Teacher, department, class, subject CRUD UIs and APIs; student edit UI; CSV import/export |
| 4 | Attendance, QR attendance, timetable | 🟡 QR sessions (create, live count, scan, duplicate/expiry/enrolment checks) ✅. ⬜ Manual attendance sheet, corrections with authorisation, reports, timetable UI (conflict checker exists in `lib/services/timetable.ts`) |
| 5 | Exams, results, insights | 🟡 Insights engine + dashboards ✅; grade calc ✅. ⬜ Exam creation UI, marks entry (use `calcGrade`), publish flow + notifications, mark sheet PDF |
| 6 | Fees, payments, receipts | 🟡 Admin fee table, idempotent payment recording, notifications ✅. ⬜ Fee structure UI, bulk assign, receipt PDF, student/parent fee pages, overdue job |
| 7 | Parent portal, assignments, messaging | 🟡 Parent dashboard ✅. ⬜ Assignment CRUD + submission UI, conversations UI (models + seed exist) |
| 8 | Notifications, documents, ID cards, certificates | 🟡 Notification centre ✅. ⬜ Document upload/download (private storage, `Document` model ready), ID card PDF (`pdfkit` installed), certificates |
| 9 | Analytics, audit logs, reports | 🟡 Audit writer + admin charts ✅. ⬜ Audit log viewer, report pages with PDF/CSV export, date/department/class filters |
| 10 | Testing, responsive polish, deployment | 🟡 Unit tests for core rules ✅. ⬜ API integration tests against a test DB, Playwright flows |

## Conventions for new features
- **API route**: `app/api/<thing>/route.ts`, wrap with `handler()`, call `requireUser("<permission>")`, validate with a Zod schema from `lib/validations`, write sensitive changes with `audit()`.
- **New permission**: add to `lib/permissions/index.ts`, then add a test in `tests/permissions.test.ts`.
- **New page**: put it under the role folder (it inherits the layout guard) and add a link in `lib/nav.ts`. Only link pages that exist.
- **Business rules** live in `lib/services/*` so they are unit-testable without HTTP.
- **Tables**: query in a server component, filter by the signed-in user's scope, and add an empty state.

## Suggested next tasks (small and high-value)
1. Teacher/department/class CRUD using the student API as the pattern.
2. Marks-entry page for teachers: POST `/api/exams/[id]/marks` → `calcGrade` → upsert `ExamResult` → audit.
3. Receipt PDF route `/api/payments/[id]/receipt` with `pdfkit`, authorised for admin, the student, and verified parents.
4. Document upload with MIME + size validation, saved under `STORAGE_DIR`, streamed through an authorised route.
5. CSV import with a preview step and row-wise error report (`papaparse`).
