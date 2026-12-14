# SABER GROUP — Alumni Portal

Next.js 16 · TypeScript · Tailwind v4 · Framer Motion · Lucide · PostgreSQL (`pg`; embedded PGlite fallback) · Vercel Blob · Zod.
Dark-only neutral-black design system (tokens in `app/globals.css`), EN/AR with RTL.

## Run
```bash
npm install
cp .env.example .env.local      # set ADMIN_EMAIL / ADMIN_PASSWORD for a real deployment
npm run dev                     # http://localhost:3000  (Node 22)
npm run build && npm start
```
On an **empty** database:
- `ADMIN_EMAIL`+`ADMIN_PASSWORD` create the first admin.
- `SEED_SAMPLE_DATA=1` (default outside production) loads **clearly labelled fictional sample data** (red banner on every page, `is_sample=1`, `@example.test` emails, placeholder SVG imagery).
  Dev logins (password `Sample#Pass2026`): `admin@sample.saber.test`, `supervisor@sample.saber.test`, `layla@sample.saber.test` (graduate).
- Production never loads sample data unless explicitly enabled. Delete sample rows with `DELETE FROM graduates WHERE is_sample=1` (cascades) once real data exists; the banner disappears automatically.

### Storage
| Env | Effect |
|---|---|
| `DATABASE_URL` | Postgres connection string (Neon/Supabase/any). Schema is created automatically. Unset → embedded PGlite (`./data/pg`, in-memory on Vercel = demo only) |
| `BLOB_READ_WRITE_TOKEN` | Uploads go to Vercel Blob (public URLs). Unset → local disk `UPLOAD_DIR` (`./data/uploads`) |
| `TRAINING_BRIDGE_URL`, `TRAINING_BRIDGE_KEY` | Training login bridge (see above) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | First admin on an empty DB |
| `SEED_SAMPLE_DATA`, `SITE_URL`, `PGLITE_DIR`, `UPLOAD_DIR` | as named |

## Architecture
```
app/            routes (public, /dashboard graduate, /admin staff), route handlers (/files, /api/art, /api/export)
lib/db.ts       schema + thin query helpers (all SQL parameterised)      lib/queries.ts  public read models
lib/auth.ts     scrypt passwords, hashed server-side sessions, RBAC guards  lib/files.ts  validated uploads (type+size+magic bytes)
lib/actions/    server actions: session · public (contact) · graduate (self-service) · admin
components/     Navbar, Cards, Lightbox/BeforeAfter, FilterBar, Modal (<dialog>), Toast, ActionForm…
```
Roles: `admin` (everything, users/permissions) · `editor` (graduates, projects, courses, content, import/export) · `graduate` (own profile only — `graduate_id` always comes from the session, never the form).
Security: httpOnly SameSite cookies, 5-attempt lockout, Zod validation, https-only external links, CSV-injection-safe export, security headers, upload sniffing, admin routes `noindex`, private contact data never sent to the client unless the graduate enabled it.

## Review workflow
Graduates never publish directly. Profile changes (bio, title, links, photo…) are saved as a **draft** (`profile_drafts`); new experience entries and projects are `pending`.
Supervisor/Admin → **Profile & experience reviews** and **Project review**: *Approve*, *Edit & approve* (a comment explaining the edit is required and shown to the graduate), or *Reject* (reason required). Nothing is public until approved; the public site keeps showing the last approved version.
A graduate created from a Training login is `pending` (hidden) until their first profile submission is approved.

## Training login (ID + password)
Graduates sign in with their **Training ID + Training portal password**; staff sign in with email. The Alumni backend calls the Training bridge (`TRAINING_BRIDGE_URL`, `TRAINING_BRIDGE_KEY`); only students who finished the course (Training decides: management ticks «للخريجين» on the student record) are allowed; first login provisions the graduate + account.
Training side: `integration/training-alumni-bridge.js` (read-only function `alumniBridge`, secret `ALUMNI_BRIDGE_KEY`). It must be added to `training-sys-updated-august-2026/functions` and deployed with the owner's approval — see the header of that file. Without the env vars, Training-ID login answers "not connected" and email login still works.

## Top Students
`/top-students` lists graduates with a rank (Admin → Graduates → edit → *Top Students rank / note*).

## Database
`users, sessions, courses, batches, graduates, graduate_courses, experiences, skills, projects, messages, settings, audit_log` plus the Training OS adapter tables `training_students, training_student_projects`.
Uniqueness guarantees no duplicates: `graduates.student_id UNIQUE`, `training_students.graduate_id UNIQUE`, `projects.training_project_id UNIQUE`.

## Training OS integration
No Training OS codebase was available in this environment, so integration is an **adapter boundary**: `training_students` / `training_student_projects` mirror the fields needed (name, email, phone, course, batch, status, completion date, certificate, course projects).
Admin → *Training OS students* → **Convert** runs one transaction that reuses the student record (no copy of identity), creates a verified graduate, links course/batch/certificate/instructor, imports course projects (idempotent), and optionally provisions a graduate login with a one-time temporary password.
To connect the real system: replace those two tables with views / a foreign-data wrapper (or a sync job) over the Training OS database — no Training OS table is modified.

## Production notes
- Seeding is guarded by a `settings.seeded` row claimed in a transaction, so concurrent instances seed once.
- Replace `components/Logo.tsx` with the official SABER GROUP logo asset (a placeholder wordmark is used).
- Contact-form messages are stored and shown in the graduate dashboard; add an email provider to notify graduates.
- Admin UI is English-only; public site and graduate flows are bilingual.
