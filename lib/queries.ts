import "server-only";
import { all, get, json } from "./db";

export const PAGE_SIZE = 12;
export type Grad = {
  id: number; slug: string; full_name: string; title: string; specialization: string; company: string; location: string; years_exp: number;
  employment_status: "employed" | "freelance" | "seeking" | "studying"; available: number; verified: number; featured: number; status: string;
  bio: string; summary: string; achievements: string; interests: string; photo: string | null; cover: string | null; cv: string | null;
  linkedin: string | null; behance: string | null; website: string | null; email: string | null; phone: string | null; show_email: number; show_phone: number;
  course_id: number | null; batch_id: number | null; graduation_date: string | null; is_sample: number; top_rank: number | null; top_note: string; review_note: string; review_at: string | null; course_name: string | null; course_name_ar: string | null;
};
export type Project = {
  id: number; slug: string; graduate_id: number; kind: "course" | "professional"; title: string; description: string; category: string; course_id: number | null;
  software: string[]; completed_at: string | null; cover: string | null; images: string[]; before_img: string | null; after_img: string | null; links: { label: string; url: string }[];
  status: "pending" | "approved" | "rejected"; reject_reason: string | null; featured: number; is_sample: number;
  g_name?: string; g_slug?: string; g_photo?: string | null; g_title?: string; course_name?: string | null;
};
const GSEL = `SELECT g.*, c.name_en AS course_name, c.name_ar AS course_name_ar FROM graduates g LEFT JOIN courses c ON c.id=g.course_id`;
const hydrate = (r: any): Project => ({ ...r, software: json(r.software, []), images: json(r.images, []), links: json(r.links, []) });
const PSEL = `SELECT p.*, g.full_name AS g_name, g.slug AS g_slug, g.photo AS g_photo, g.title AS g_title, c.name_en AS course_name
  FROM projects p JOIN graduates g ON g.id=p.graduate_id LEFT JOIN courses c ON c.id=p.course_id`;
const PUBLIC_P = `p.status='approved' AND g.status='active'`;

export type GradFilters = { q?: string; course?: string; spec?: string; year?: string; exp?: string; skill?: string; status?: string; avail?: string; sort?: string; page?: number };

export async function listGraduates(f: GradFilters) {
  const w: string[] = ["g.status='active'"]; const p: (string | number)[] = [];
  if (f.q) { const l = `%${f.q.replace(/[%_]/g, "")}%`; w.push(`(g.full_name ILIKE ? OR g.title ILIKE ? OR g.company ILIKE ? OR g.specialization ILIKE ? OR EXISTS (SELECT 1 FROM skills s WHERE s.graduate_id=g.id AND s.name ILIKE ?))`); p.push(l, l, l, l, l); }
  if (f.course && /^\d+$/.test(f.course)) { w.push("g.course_id=?"); p.push(+f.course); }
  if (f.spec) { w.push("g.specialization=?"); p.push(f.spec); }
  if (f.year && /^\d{4}$/.test(f.year)) { w.push("substr(g.graduation_date,1,4)=?"); p.push(f.year); }
  if (f.exp === "junior") w.push("g.years_exp<=2"); else if (f.exp === "mid") w.push("g.years_exp BETWEEN 3 AND 5"); else if (f.exp === "senior") w.push("g.years_exp>=6");
  if (f.skill) { w.push("EXISTS (SELECT 1 FROM skills s WHERE s.graduate_id=g.id AND lower(s.name)=lower(?))"); p.push(f.skill); }
  if (f.status && ["employed", "freelance", "seeking", "studying"].includes(f.status)) { w.push("g.employment_status=?"); p.push(f.status); }
  if (f.avail === "1") w.push("g.available=1");
  const order = f.sort === "name" ? "lower(g.full_name)" : f.sort === "exp" ? "g.years_exp DESC, g.full_name" : f.sort === "recent" ? "g.graduation_date DESC" : "g.featured DESC, g.verified DESC, g.graduation_date DESC, g.full_name";
  const where = w.join(" AND ");
  const total = (await get<{ n: number }>(`SELECT COUNT(*) n FROM graduates g WHERE ${where}`, ...p))!.n;
  const page = Math.max(1, Math.min(f.page ?? 1, Math.max(1, Math.ceil(total / PAGE_SIZE))));
  const rows = await all<Grad>(`${GSEL} WHERE ${where} ORDER BY ${order} LIMIT ${PAGE_SIZE} OFFSET ${(page - 1) * PAGE_SIZE}`, ...p);
  return { rows, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function filterOptions() {
  const [courses, specs, years, skills] = await Promise.all([
    all<{ id: number; name_en: string; name_ar: string }>("SELECT id,name_en,name_ar FROM courses ORDER BY name_en"),
    all<{ specialization: string }>("SELECT DISTINCT specialization FROM graduates WHERE status='active' AND specialization<>'' ORDER BY 1"),
    all<{ y: string }>("SELECT DISTINCT substr(graduation_date,1,4) y FROM graduates WHERE status='active' AND graduation_date IS NOT NULL ORDER BY 1 DESC"),
    all<{ name: string }>("SELECT MIN(s.name) AS name, COUNT(*) n FROM skills s JOIN graduates g ON g.id=s.graduate_id WHERE g.status='active' GROUP BY lower(s.name) ORDER BY n DESC, MIN(s.name)"),
  ]);
  return { courses, specs: specs.map((r) => r.specialization), years: years.map((r) => r.y), skills: skills.map((r) => r.name) };
}

export const featuredGraduates = (n = 4) => all<Grad>(`${GSEL} WHERE g.status='active' AND g.featured=1 ORDER BY g.graduation_date DESC LIMIT ${n}`);
export function getGraduate(slug: string, includeArchived = false) {
  return get<Grad>(`${GSEL} WHERE g.slug=? ${includeArchived ? "" : "AND g.status='active'"}`, slug);
}
export const getGraduateById = (id: number) => get<Grad>(`${GSEL} WHERE g.id=?`, id);
export const graduateSkills = (id: number) => all<{ id: number; name: string; level: number }>("SELECT id,name,level FROM skills WHERE graduate_id=? ORDER BY level DESC, name", id);
export const graduateExperience = (id: number, includePending = false) => all<any>(`SELECT * FROM experiences WHERE graduate_id=? ${includePending ? "" : "AND status='approved'"} ORDER BY is_current DESC, start_date DESC`, id);
export const topStudents = () => all<Grad>(`${GSEL} WHERE g.status='active' AND g.top_rank IS NOT NULL ORDER BY g.top_rank, g.full_name LIMIT 30`);
export const graduateAcademy = (id: number) => all<any>(
  `SELECT gc.*, c.name_en, c.name_ar, c.specialization, COALESCE(gc.instructor, c.instructor) AS instr FROM graduate_courses gc JOIN courses c ON c.id=gc.course_id WHERE gc.graduate_id=? ORDER BY gc.graduation_date DESC`, id);
export const graduateProjects = async (id: number, kind: "course" | "professional", publicOnly = true) =>
  (await all<any>(`${PSEL} WHERE p.graduate_id=? AND p.kind=? ${publicOnly ? "AND p.status='approved'" : ""} ORDER BY p.completed_at DESC, p.id DESC`, id, kind)).map(hydrate);

export type ProjFilters = { q?: string; kind?: string; category?: string; software?: string; page?: number };
export async function listProjects(f: ProjFilters) {
  const w = [PUBLIC_P]; const p: (string | number)[] = [];
  if (f.q) { const l = `%${f.q.replace(/[%_]/g, "")}%`; w.push("(p.title ILIKE ? OR p.description ILIKE ? OR g.full_name ILIKE ?)"); p.push(l, l, l); }
  if (f.kind === "course" || f.kind === "professional") { w.push("p.kind=?"); p.push(f.kind); }
  if (f.category) { w.push("p.category=?"); p.push(f.category); }
  if (f.software) { w.push("EXISTS (SELECT 1 FROM jsonb_array_elements_text(p.software::jsonb) j WHERE j=?)"); p.push(f.software); }
  const where = w.join(" AND ");
  const size = 12;
  const total = (await get<{ n: number }>(`SELECT COUNT(*) n FROM projects p JOIN graduates g ON g.id=p.graduate_id WHERE ${where}`, ...p))!.n;
  const pages = Math.max(1, Math.ceil(total / size));
  const page = Math.max(1, Math.min(f.page ?? 1, pages));
  const rows = (await all<any>(`${PSEL} WHERE ${where} ORDER BY p.featured DESC, p.completed_at DESC, p.id DESC LIMIT ${size} OFFSET ${(page - 1) * size}`, ...p)).map(hydrate);
  return { rows, total, page, pages };
}
export const projectOptions = async () => {
  const [c, sw] = await Promise.all([
    all<{ category: string }>("SELECT DISTINCT p.category FROM projects p JOIN graduates g ON g.id=p.graduate_id WHERE p.status='approved' AND g.status='active' AND p.category<>'' ORDER BY 1"),
    all<{ value: string }>("SELECT DISTINCT j AS value FROM projects p, jsonb_array_elements_text(p.software::jsonb) j WHERE p.status='approved' ORDER BY 1"),
  ]);
  return { categories: c.map((r) => r.category), software: sw.map((r) => r.value) };
};
export const featuredProjects = async (n = 6) => (await all<any>(`${PSEL} WHERE ${PUBLIC_P} AND p.featured=1 ORDER BY p.completed_at DESC LIMIT ${n}`)).map(hydrate);
export const getProject = async (slug: string) => { const r = await get<any>(`${PSEL} WHERE p.slug=? AND ${PUBLIC_P}`, slug); return r ? hydrate(r) : undefined; };
export const getProjectById = async (id: number) => { const r = await get<any>(`${PSEL} WHERE p.id=?`, id); return r ? hydrate(r) : undefined; };
export async function relatedProjects(p: Project, n = 3) {
  return (await all<any>(`${PSEL} WHERE ${PUBLIC_P} AND p.id<>? ORDER BY (p.category=?) DESC, (p.graduate_id=?) DESC, p.completed_at DESC LIMIT ${n}`, p.id, p.category, p.graduate_id)).map(hydrate);
}

export async function stats() {
  const one = async (sql: string) => (await get<{ n: number }>(sql))!.n;
  const [graduates, projects, employed, specs, sample, real] = await Promise.all([
    one("SELECT COUNT(*) n FROM graduates WHERE status='active'"),
    one("SELECT COUNT(*) n FROM projects p JOIN graduates g ON g.id=p.graduate_id WHERE p.status='approved' AND g.status='active'"),
    one("SELECT COUNT(*) n FROM graduates WHERE status='active' AND employment_status IN ('employed','freelance')"),
    one("SELECT COUNT(DISTINCT specialization) n FROM graduates WHERE status='active' AND specialization<>''"),
    one("SELECT COUNT(*) n FROM graduates WHERE is_sample=1"),
    one("SELECT COUNT(*) n FROM graduates WHERE is_sample=0"),
  ]);
  return { graduates, projects, employed, specs, sample: sample > 0, real: real > 0 };
}
export const sitemapData = async () => ({
  graduates: await all<{ slug: string }>("SELECT slug FROM graduates WHERE status='active'"),
  projects: await all<{ slug: string }>("SELECT p.slug FROM projects p JOIN graduates g ON g.id=p.graduate_id WHERE p.status='approved' AND g.status='active'"),
});
