"use server";
import { revalidatePath } from "next/cache";
import crypto from "node:crypto";
import { z } from "zod";
import { requireStaff, requireAdmin, hashPassword } from "../auth";
import { all, get, run, tx, uniqueSlug, slugify, audit, setSetting } from "../db";
import { saveUpload } from "../files";
import { parseCsv } from "../csv";
import { adminProfileSchema, profileSchema, fileOf, firstError, type Result } from "../validation";

const wrap = async (fn: () => Promise<Result>): Promise<Result> => {
  try { return await fn(); } catch (e) {
    const m = e instanceof Error ? e.message : "";
    return { error: /UNIQUE/i.test(m) ? "Already exists (duplicate)" : /FOREIGN KEY/i.test(m) ? "Cannot complete: record is in use" : e instanceof z.ZodError ? "Invalid input" : m || "Something went wrong" };
  }
};
const tempPassword = () => crypto.randomBytes(9).toString("base64url") + "9a";
const touch = () => { for (const p of ["/", "/graduates", "/projects", "/admin"]) revalidatePath(p); revalidatePath("/graduates/[slug]", "page"); revalidatePath("/projects/[slug]", "page"); };

async function makeAccount(graduateId: number, email: string, name: string): Promise<string> {
  const pw = tempPassword();
  await run("INSERT INTO users (email,password_hash,name,role,graduate_id) VALUES (?,?,?,'graduate',?)", email.toLowerCase(), hashPassword(pw), name, graduateId);
  return pw;
}

/* ───── Graduates ───── */
export async function saveGraduate(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const p = adminProfileSchema.safeParse(Object.fromEntries(fd));
    if (!p.success) return { error: firstError(p.error) };
    const d = p.data; const id = Number(fd.get("id")) || 0;
    const photo = fileOf(fd, "photo"), cover = fileOf(fd, "cover"), cv = fileOf(fd, "cv");
    const photoUrl = photo ? await saveUpload(photo, "image") : null, coverUrl = cover ? await saveUpload(cover, "image") : null, cvUrl = cv ? await saveUpload(cv, "pdf") : null;
    const vals = [d.full_name, d.title, d.specialization, d.company, d.location, d.years_exp, d.employment_status, +d.available, d.bio, d.summary, d.achievements, d.interests,
      d.linkedin || null, d.behance || null, d.website || null, d.email || null, d.phone || null, +d.show_email, +d.show_phone, +d.verified, +d.featured, d.status,
      d.course_id ?? null, d.batch_id ?? null, d.graduation_date ?? null, d.top_rank ?? null, d.top_note] as const;
    if (id) {
      if (!await get("SELECT 1 FROM graduates WHERE id=?", id)) return { error: "Not found" };
      await run(`UPDATE graduates SET full_name=?,title=?,specialization=?,company=?,location=?,years_exp=?,employment_status=?,available=?,bio=?,summary=?,achievements=?,interests=?,linkedin=?,behance=?,website=?,email=?,phone=?,show_email=?,show_phone=?,verified=?,featured=?,status=?,course_id=?,batch_id=?,graduation_date=?,top_rank=?,top_note=?,
        photo=COALESCE(?,photo),cover=COALESCE(?,cover),cv=COALESCE(?,cv) WHERE id=?`, ...vals, photoUrl, coverUrl, cvUrl, id);
      await audit(u.id, "graduate.update", String(id)); touch(); return { ok: true };
    }
    const slug = await uniqueSlug("graduates", d.full_name);
    const gid = (await run(`INSERT INTO graduates (full_name,title,specialization,company,location,years_exp,employment_status,available,bio,summary,achievements,interests,linkedin,behance,website,email,phone,show_email,show_phone,verified,featured,status,course_id,batch_id,graduation_date,top_rank,top_note,photo,cover,cv,slug)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, ...vals, photoUrl, coverUrl, cvUrl, slug)).id;
    if (d.course_id) await run("INSERT INTO graduate_courses (graduate_id,course_id,batch_id,graduation_date,instructor) VALUES (?,?,?,?,(SELECT instructor FROM courses WHERE id=?))", gid, d.course_id, d.batch_id ?? null, d.graduation_date ?? null, d.course_id);
    let secret: string | undefined;
    if (fd.get("create_login") === "on" && d.email) secret = await makeAccount(gid, d.email, d.full_name);
    await audit(u.id, "graduate.create", String(gid)); touch();
    return { ok: true, info: secret ? `Graduate created. Temporary password (shown once):` : "Graduate created", secret };
  });
}
export async function setGraduateFlag(id: number, flag: "verified" | "featured" | "archived" | "active"): Promise<Result> {
  const u = await requireStaff();
  if (!await get("SELECT 1 FROM graduates WHERE id=?", id)) return { error: "Not found" };
  if (flag === "verified" || flag === "featured") await run(`UPDATE graduates SET ${flag}=1-${flag} WHERE id=?`, id);
  else { await run("UPDATE graduates SET status=? WHERE id=?", flag, id); await run("UPDATE users SET active=? WHERE graduate_id=?", flag === "active" ? 1 : 0, id); if (flag === "archived") await run("DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE graduate_id=?)", id); }
  await audit(u.id, `graduate.${flag}`, String(id)); touch(); return { ok: true };
}
export async function createGraduateAccount(id: number): Promise<Result> {
  const u = await requireStaff();
  const g = await get<any>("SELECT * FROM graduates WHERE id=?", id);
  if (!g) return { error: "Not found" };
  if (!g.email) return { error: "Add an email to the graduate first" };
  if (await get("SELECT 1 FROM users WHERE graduate_id=?", id)) return { error: "This graduate already has an account" };
  return wrap(async () => { const secret = await makeAccount(id, g.email, g.full_name); await audit(u.id, "account.create", String(id)); return { ok: true, info: "Account created. Temporary password (shown once):", secret }; });
}

/* ───── Projects ───── */
export async function moderateProject(id: number, action: "approve" | "reject" | "feature" | "unapprove", reason = ""): Promise<Result> {
  const u = await requireStaff();
  if (!await get("SELECT 1 FROM projects WHERE id=?", id)) return { error: "Not found" };
  const now = "to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')";
  if (action === "approve") await run(`UPDATE projects SET status='approved',reject_reason=NULL,review_note='',staff_edited=0,reviewed_by=?,reviewed_at=${now} WHERE id=?`, u.id, id);
  else if (action === "reject") { const why = reason.trim().slice(0, 300); if (why.length < 3) return { error: "Write the reason for rejecting (shown to the graduate)" };
    await run(`UPDATE projects SET status='rejected',featured=0,reject_reason=?,review_note=?,reviewed_by=?,reviewed_at=${now} WHERE id=?`, why, why, u.id, id); }
  else if (action === "unapprove") await run("UPDATE projects SET status='pending',featured=0 WHERE id=?", id);
  else { if ((await get<any>("SELECT status FROM projects WHERE id=?", id))!.status !== "approved") return { error: "Only approved projects can be featured" }; await run("UPDATE projects SET featured=1-featured WHERE id=?", id); }
  await audit(u.id, `project.${action}`, String(id)); touch(); return { ok: true };
}

/* ───── Courses / batches ───── */
const courseSchema = z.object({ name_en: z.string().trim().min(2).max(120), name_ar: z.string().trim().max(120).default(""), specialization: z.string().trim().min(2).max(100), instructor: z.string().trim().max(100).default("") });
export async function addCourse(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const p = courseSchema.safeParse(Object.fromEntries(fd)); if (!p.success) return { error: firstError(p.error) };
    let slug = slugify(p.data.name_en), n = 1; while (await get("SELECT 1 FROM courses WHERE slug=?", slug)) slug = `${slugify(p.data.name_en)}-${++n}`;
    await run("INSERT INTO courses (slug,name_en,name_ar,specialization,instructor) VALUES (?,?,?,?,?)", slug, p.data.name_en, p.data.name_ar, p.data.specialization, p.data.instructor);
    await audit(u.id, "course.create", slug); revalidatePath("/admin/courses"); return { ok: true };
  });
}
const batchSchema = z.object({ course_id: z.coerce.number().int().positive(), name: z.string().trim().min(2).max(80), graduation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) });
export async function addBatch(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const p = batchSchema.safeParse(Object.fromEntries(fd)); if (!p.success) return { error: firstError(p.error) };
    await run("INSERT INTO batches (course_id,name,graduation_date) VALUES (?,?,?)", p.data.course_id, p.data.name, p.data.graduation_date);
    await audit(u.id, "batch.create", p.data.name); revalidatePath("/admin/courses"); return { ok: true };
  });
}
export async function deleteBatch(id: number): Promise<Result> {
  await requireAdmin();
  return wrap(async () => { if (await get("SELECT 1 FROM graduates WHERE batch_id=?", id) || await get("SELECT 1 FROM training_students WHERE batch_id=?", id)) return { error: "Batch has students/graduates" }; await run("DELETE FROM batches WHERE id=?", id); revalidatePath("/admin/courses"); return { ok: true }; });
}

/* ───── Training OS → Graduate conversion ───── */
export async function convertStudent(studentId: number, makeLogin: boolean): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const s = await get<any>("SELECT s.*, c.specialization, c.instructor, b.graduation_date AS batch_date FROM training_students s JOIN courses c ON c.id=s.course_id LEFT JOIN batches b ON b.id=s.batch_id WHERE s.id=?", studentId);
    if (!s) return { error: "Student not found" };
    if (s.status !== "completed") return { error: "Only students who completed their course can be converted" };
    if (s.graduate_id || await get("SELECT 1 FROM graduates WHERE student_id=?", studentId)) return { error: "Already converted to a graduate" };
    if (makeLogin && await get("SELECT 1 FROM users WHERE lower(email)=lower(?)", s.email)) return { error: "A user with this email already exists" };
    const gdate = s.completed_at ?? s.batch_date ?? new Date().toISOString().slice(0, 10);
    let secret: string | undefined;
    await tx(async () => {
      const gid = (await run(`INSERT INTO graduates (slug,student_id,full_name,specialization,email,phone,course_id,batch_id,graduation_date,verified,employment_status,available,is_sample)
        VALUES (?,?,?,?,?,?,?,?,?,1,'seeking',1,?)`, await uniqueSlug("graduates", s.full_name), studentId, s.full_name, s.specialization, s.email, s.phone, s.course_id, s.batch_id, gdate, s.is_sample)).id;
      await run("INSERT INTO graduate_courses (graduate_id,course_id,batch_id,graduation_date,instructor,certificate_code) VALUES (?,?,?,?,?,?)", gid, s.course_id, s.batch_id, gdate, s.instructor, s.certificate_code);
      for (const tp of await all<any>("SELECT * FROM training_student_projects WHERE student_id=?", studentId)) {
        await run(`INSERT INTO projects (slug,graduate_id,kind,title,description,category,course_id,software,completed_at,cover,images,status,training_project_id,is_sample) VALUES (?,?, 'course',?,?,?,?,?,?,?,?, 'approved',?,?)`,
          await uniqueSlug("projects", tp.title), gid, tp.title, tp.description, "", s.course_id, tp.software, tp.completed_at, tp.cover, tp.images, tp.id, s.is_sample);
      }
      await run("UPDATE training_students SET graduate_id=? WHERE id=?", gid, studentId);
      if (makeLogin) secret = await makeAccount(gid, s.email, s.full_name);
    });
    await audit(u.id, "student.convert", String(studentId)); touch(); revalidatePath("/admin/students");
    return { ok: true, info: secret ? "Converted to graduate. Temporary password (shown once):" : "Converted to graduate", secret };
  });
}

/* ───── CSV import ───── */
export async function importGraduates(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const f = fileOf(fd, "file"); if (!f) return { error: "Choose a CSV file" };
    if (f.size > 2 * 1024 * 1024) return { error: "CSV too large (max 2MB)" };
    const rows = parseCsv((await f.text()).replace(/^﻿/, ""));
    if (rows.length < 2) return { error: "CSV has no data rows" };
    if (rows.length > 2001) return { error: "Maximum 2000 rows per import" };
    const head = rows[0].map((h) => h.trim().toLowerCase());
    if (!head.includes("full_name")) return { error: "Missing required column: full_name" };
    const col = (r: string[], k: string) => (r[head.indexOf(k)] ?? "").trim();
    let created = 0, skipped = 0; const errs: string[] = [];
    await tx(async () => { for (const [i, r] of rows.slice(1).entries()) {
      const name = col(r, "full_name"), email = col(r, "email").toLowerCase();
      if (name.length < 2) { errs.push(`row ${i + 2}: name`); continue; }
      if (email && (!z.string().email().safeParse(email).success || await get("SELECT 1 FROM graduates WHERE lower(email)=?", email))) { skipped++; continue; }
      const course = col(r, "course") ? await get<any>("SELECT id FROM courses WHERE lower(name_en)=lower(?) OR slug=?", col(r, "course"), col(r, "course")) : undefined;
      const st = ["employed", "freelance", "seeking", "studying"].includes(col(r, "employment_status")) ? col(r, "employment_status") : "seeking";
      const gd = /^\d{4}-\d{2}-\d{2}$/.test(col(r, "graduation_date")) ? col(r, "graduation_date") : null;
      await run(`INSERT INTO graduates (slug,full_name,title,specialization,company,location,years_exp,employment_status,email,phone,course_id,graduation_date,verified) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0)`,
        await uniqueSlug("graduates", name), name, col(r, "title").slice(0, 120), col(r, "specialization").slice(0, 120), col(r, "company").slice(0, 120), col(r, "location").slice(0, 120),
        Math.min(60, Math.max(0, parseInt(col(r, "years_exp")) || 0)), st, email || null, col(r, "phone").slice(0, 30) || null, course?.id ?? null, gd);
      created++;
    } });
    await audit(u.id, "graduate.import", `${created} created, ${skipped} skipped`); touch();
    return { ok: true, info: `Imported ${created}, skipped ${skipped} duplicates/invalid${errs.length ? `, ${errs.length} rows rejected (${errs.slice(0, 3).join("; ")})` : ""}` };
  });
}

/* ───── Users (admin only) ───── */
const userSchema = z.object({ email: z.string().trim().email().max(200), name: z.string().trim().min(2).max(100), role: z.enum(["admin", "supervisor"]) });
export async function createStaff(_: Result | undefined, fd: FormData): Promise<Result> {
  const a = await requireAdmin();
  return wrap(async () => {
    const p = userSchema.safeParse(Object.fromEntries(fd)); if (!p.success) return { error: firstError(p.error) };
    const pw = tempPassword(); await run("INSERT INTO users (email,password_hash,name,role) VALUES (?,?,?,?)", p.data.email.toLowerCase(), hashPassword(pw), p.data.name, p.data.role);
    await audit(a.id, "user.create", p.data.email); revalidatePath("/admin/users");
    return { ok: true, info: "User created. Temporary password (shown once):", secret: pw };
  });
}
export async function setUserRole(id: number, role: "admin" | "supervisor"): Promise<Result> {
  const a = await requireAdmin();
  if (id === a.id) return { error: "You cannot change your own role" };
  const t = await get<any>("SELECT role FROM users WHERE id=?", id); if (!t) return { error: "Not found" }; if (t.role === "graduate") return { error: "Graduate accounts have a fixed role" };
  await run("UPDATE users SET role=? WHERE id=?", role, id); await run("DELETE FROM sessions WHERE user_id=?", id); await audit(a.id, "user.role", `${id}:${role}`); revalidatePath("/admin/users"); return { ok: true };
}
export async function toggleUserActive(id: number): Promise<Result> {
  const a = await requireAdmin();
  if (id === a.id) return { error: "You cannot deactivate yourself" };
  await run("UPDATE users SET active=1-active WHERE id=?", id); await run("DELETE FROM sessions WHERE user_id=?", id); await audit(a.id, "user.toggle", String(id)); revalidatePath("/admin/users"); return { ok: true };
}
export async function resetUserPassword(id: number): Promise<Result> {
  const a = await requireAdmin();
  if (!await get("SELECT 1 FROM users WHERE id=?", id)) return { error: "Not found" };
  const pw = tempPassword(); await run("UPDATE users SET password_hash=?,failed_logins=0,locked_until=0 WHERE id=?", hashPassword(pw), id); await run("DELETE FROM sessions WHERE user_id=?", id);
  await audit(a.id, "user.reset", String(id)); return { ok: true, info: "Password reset. Temporary password (shown once):", secret: pw };
}

/* ───── Website content ───── */
const CONTENT_KEYS = ["hero.desc", "about.lead", "about.p1", "about.p2"] as const;
export async function saveContent(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  for (const k of CONTENT_KEYS) for (const l of ["en", "ar"]) {
    const v = String(fd.get(`${k}__${l}`) ?? "").trim().slice(0, 1500);
    if (v) await setSetting(`content:${k}:${l}`, v); else await run("DELETE FROM settings WHERE key=?", `content:${k}:${l}`);
  }
  await audit(u.id, "content.update"); revalidatePath("/"); revalidatePath("/about"); return { ok: true };
}

/* ───── Review workflow: approve · edit + approve with a comment · reject with a reason ───── */
const NOW = "to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')";
const commentOf = (v: unknown) => String(v ?? "").trim().slice(0, 500);

async function applyProfile(gid: number, d: any, urls: { photo?: string | null; cover?: string | null; cv?: string | null }, note: string) {
  await run(`UPDATE graduates SET full_name=?,title=?,specialization=?,company=?,location=?,years_exp=?,employment_status=?,available=?,bio=?,summary=?,achievements=?,interests=?,
    linkedin=?,behance=?,website=?,email=?,phone=?,show_email=?,show_phone=?,photo=COALESCE(?,photo),cover=COALESCE(?,cover),cv=COALESCE(?,cv),
    review_note=?,review_at=${NOW},status=CASE WHEN status='pending' THEN 'active' ELSE status END WHERE id=?`,
    d.full_name, d.title, d.specialization, d.company, d.location, d.years_exp, d.employment_status, +!!d.available, d.bio, d.summary, d.achievements, d.interests,
    d.linkedin || null, d.behance || null, d.website || null, d.email || null, d.phone || null, +!!d.show_email, +!!d.show_phone, urls.photo ?? null, urls.cover ?? null, urls.cv ?? null, note, gid);
  await run("DELETE FROM profile_drafts WHERE graduate_id=?", gid);
}
export async function reviewProfile(gid: number, decision: "approve" | "reject", reason = ""): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const dr = await get<any>("SELECT * FROM profile_drafts WHERE graduate_id=?", gid);
    if (!dr) return { error: "No pending submission" };
    if (decision === "approve") await applyProfile(gid, JSON.parse(dr.data), dr, "");
    else { const why = reason.trim().slice(0, 500); if (why.length < 3) return { error: "Write the reason for rejecting (shown to the graduate)" };
      await run("UPDATE profile_drafts SET status='rejected',note=? WHERE graduate_id=?", why, gid); }
    await audit(u.id, `profile.${decision}`, String(gid)); touch(); revalidatePath("/admin/reviews"); return { ok: true };
  });
}
export async function editApproveProfile(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const gid = Number(fd.get("graduate_id")) || 0; const comment = commentOf(fd.get("comment"));
    if (comment.length < 5) return { error: "Write a comment explaining what you edited and why (shown to the graduate)" };
    const p = profileSchema.safeParse(Object.fromEntries(fd)); if (!p.success) return { error: firstError(p.error) };
    const dr = await get<any>("SELECT * FROM profile_drafts WHERE graduate_id=?", gid); if (!dr) return { error: "No pending submission" };
    await applyProfile(gid, p.data, dr, comment);
    await audit(u.id, "profile.edit_approve", `${gid}: ${comment.slice(0, 120)}`); touch(); revalidatePath("/admin/reviews"); return { ok: true };
  });
}
export async function reviewExperience(id: number, decision: "approve" | "reject"): Promise<Result> {
  const u = await requireStaff();
  if (!await get("SELECT 1 FROM experiences WHERE id=? AND status='pending'", id)) return { error: "Not found" };
  if (decision === "approve") await run("UPDATE experiences SET status='approved' WHERE id=?", id); else await run("DELETE FROM experiences WHERE id=?", id);
  await audit(u.id, `experience.${decision}`, String(id)); touch(); revalidatePath("/admin/reviews"); return { ok: true };
}
export async function editApproveProject(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireStaff();
  return wrap(async () => {
    const id = Number(fd.get("id")) || 0; const comment = commentOf(fd.get("comment"));
    if (comment.length < 5) return { error: "Write a comment explaining what you edited and why (shown to the graduate)" };
    const d = z.object({ title: z.string().trim().min(2).max(140), description: z.string().trim().max(4000), category: z.string().trim().max(60) }).safeParse(Object.fromEntries(fd));
    if (!d.success) return { error: firstError(d.error) };
    if (!await get("SELECT 1 FROM projects WHERE id=?", id)) return { error: "Not found" };
    await run(`UPDATE projects SET title=?,description=?,category=?,status='approved',reject_reason=NULL,review_note=?,staff_edited=1,reviewed_by=?,reviewed_at=${NOW} WHERE id=?`, d.data.title, d.data.description, d.data.category, comment, u.id, id);
    await audit(u.id, "project.edit_approve", `${id}: ${comment.slice(0, 120)}`); touch(); revalidatePath("/admin/projects"); return { ok: true };
  });
}
