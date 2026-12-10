"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireGraduate } from "../auth";
import { all, get, run, tx, uniqueSlug, audit } from "../db";
import { saveUpload } from "../files";
import { profileSchema, experienceSchema, projectSchema, parseLinks, parseList, fileOf, filesOf, firstError, type Result } from "../validation";

const wrap = async (fn: () => Promise<Result>): Promise<Result> => {
  try { return await fn(); } catch (e) { return { error: e instanceof Error && !(e instanceof z.ZodError) ? e.message : "Something went wrong" }; }
};
const refresh = (slug?: string) => { revalidatePath("/dashboard"); if (slug) revalidatePath(`/graduates/${slug}`); revalidatePath("/graduates"); };

export async function updateProfile(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireGraduate();
  return wrap(async () => {
    const p = profileSchema.safeParse(Object.fromEntries(fd));
    if (!p.success) return { error: firstError(p.error) };
    const d = p.data;
    const photo = fileOf(fd, "photo"), cover = fileOf(fd, "cover"), cv = fileOf(fd, "cv");
    const photoUrl = photo ? await saveUpload(photo, "image") : null, coverUrl = cover ? await saveUpload(cover, "image") : null, cvUrl = cv ? await saveUpload(cv, "pdf") : null;
    await run(`UPDATE graduates SET full_name=?,title=?,specialization=?,company=?,location=?,years_exp=?,employment_status=?,available=?,bio=?,summary=?,achievements=?,interests=?,
      linkedin=?,behance=?,website=?,email=?,phone=?,show_email=?,show_phone=?,photo=COALESCE(?,photo),cover=COALESCE(?,cover),cv=COALESCE(?,cv) WHERE id=?`,
      d.full_name, d.title, d.specialization, d.company, d.location, d.years_exp, d.employment_status, +d.available, d.bio, d.summary, d.achievements, d.interests,
      d.linkedin || null, d.behance || null, d.website || null, d.email || null, d.phone || null, +d.show_email, +d.show_phone, photoUrl, coverUrl, cvUrl, u.graduate_id);
    refresh((await get<{ slug: string }>("SELECT slug FROM graduates WHERE id=?", u.graduate_id))?.slug);
    return { ok: true };
  });
}

export async function addExperience(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireGraduate();
  return wrap(async () => {
    const p = experienceSchema.safeParse(Object.fromEntries(fd));
    if (!p.success) return { error: firstError(p.error) };
    const d = p.data;
    if (!d.is_current && d.end_date && d.end_date < d.start_date) return { error: "End date is before start date" };
    await run("INSERT INTO experiences (graduate_id,company,position,start_date,end_date,is_current,responsibilities,achievements) VALUES (?,?,?,?,?,?,?,?)",
      u.graduate_id, d.company, d.position, d.start_date, d.is_current ? null : d.end_date ?? null, +d.is_current, d.responsibilities, d.achievements);
    refresh(); return { ok: true };
  });
}
export async function deleteExperience(id: number): Promise<Result> {
  const u = await requireGraduate();
  await run("DELETE FROM experiences WHERE id=? AND graduate_id=?", id, u.graduate_id); refresh(); return { ok: true };
}

const skillsSchema = z.array(z.object({ name: z.string().trim().min(1).max(40), level: z.number().int().min(1).max(5) })).max(40);
export async function saveSkills(skills: unknown): Promise<Result> {
  const u = await requireGraduate();
  const p = skillsSchema.safeParse(skills);
  if (!p.success) return { error: "Invalid skills" };
  await tx(async () => {
    await run("DELETE FROM skills WHERE graduate_id=?", u.graduate_id);
    const seen = new Set<string>();
    for (const s of p.data) { const k = s.name.toLowerCase(); if (seen.has(k)) continue; seen.add(k); await run("INSERT INTO skills (graduate_id,name,level) VALUES (?,?,?)", u.graduate_id, s.name, s.level); }
  });
  refresh(); return { ok: true };
}

export async function saveProject(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireGraduate();
  return wrap(async () => {
    const p = projectSchema.safeParse(Object.fromEntries(fd));
    if (!p.success) return { error: firstError(p.error) };
    const d = p.data; const id = Number(fd.get("id")) || 0;
    const existing = id ? await get<any>("SELECT * FROM projects WHERE id=? AND graduate_id=?", id, u.graduate_id) : null; // ownership enforced
    if (id && !existing) return { error: "Not found" };
    const cover = fileOf(fd, "cover"), before = fileOf(fd, "before_img"), after = fileOf(fd, "after_img"), imgs = filesOf(fd, "images");
    if (!existing && !cover) return { error: "A cover image is required" };
    if (imgs.length > 12) return { error: "Maximum 12 images per upload" };
    const coverUrl = cover ? await saveUpload(cover, "image") : null;
    const beforeUrl = before ? await saveUpload(before, "image") : null, afterUrl = after ? await saveUpload(after, "image") : null;
    const newImgs = await Promise.all(imgs.map((f) => saveUpload(f, "image")));
    const removed = new Set(fd.getAll("remove_image").map(String));
    const images = [...(existing ? JSON.parse(existing.images).filter((x: string) => !removed.has(x)) : []), ...newImgs].slice(0, 30);
    const software = JSON.stringify(parseList(d.software)), links = JSON.stringify(parseLinks(d.links));
    if (existing) {
      await run(`UPDATE projects SET title=?,description=?,category=?,kind=?,course_id=?,software=?,completed_at=?,links=?,images=?,cover=COALESCE(?,cover),before_img=COALESCE(?,before_img),after_img=COALESCE(?,after_img),
        status='pending',reject_reason=NULL WHERE id=?`, d.title, d.description, d.category, d.kind, d.kind === "course" ? d.course_id ?? null : null, software, d.completed_at ?? null, links, JSON.stringify(images), coverUrl, beforeUrl, afterUrl, id);
    } else {
      await run(`INSERT INTO projects (slug,graduate_id,kind,title,description,category,course_id,software,completed_at,cover,images,before_img,after_img,links,status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?, 'pending')`,
        await uniqueSlug("projects", d.title), u.graduate_id, d.kind, d.title, d.description, d.category, d.kind === "course" ? d.course_id ?? null : null, software, d.completed_at ?? null, coverUrl, JSON.stringify(images), beforeUrl, afterUrl, links);
    }
    refresh(); revalidatePath("/projects");
    return { ok: true, info: "Submitted for academy review" };
  });
}
export async function deleteProject(id: number): Promise<Result> {
  const u = await requireGraduate();
  await run("DELETE FROM projects WHERE id=? AND graduate_id=?", id, u.graduate_id); refresh(); revalidatePath("/projects"); return { ok: true };
}
export async function markMessagesRead(): Promise<Result> {
  const u = await requireGraduate();
  await run("UPDATE messages SET read=1 WHERE graduate_id=?", u.graduate_id); revalidatePath("/dashboard"); return { ok: true };
}
export async function changePassword(_: Result | undefined, fd: FormData): Promise<Result> {
  const u = await requireGraduate();
  const { verifyPassword, hashPassword, strongPassword } = await import("../auth");
  const cur = String(fd.get("current") ?? ""), nw = String(fd.get("next") ?? "");
  const row = (await get<{ password_hash: string }>("SELECT password_hash FROM users WHERE id=?", u.id))!;
  if (!verifyPassword(cur, row.password_hash)) return { error: "Current password is incorrect" };
  if (!strongPassword(nw)) return { error: "New password must be 10+ characters with letters and numbers" };
  await run("UPDATE users SET password_hash=? WHERE id=?", hashPassword(nw), u.id);
  await run("DELETE FROM sessions WHERE user_id=?", u.id); // invalidate other sessions
  await audit(u.id, "password_change");
  const { login } = await import("../auth");
  await login(((await get<{ email: string }>("SELECT email FROM users WHERE id=?", u.id))?.email) ?? "", nw);
  return { ok: true };
}
void all;
