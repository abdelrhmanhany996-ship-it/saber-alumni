import { z } from "zod";

const txt = (max: number) => z.string().trim().max(max).default("");
const optUrl = z.string().trim().max(300).refine((v) => !v || /^https?:\/\/[^\s]+$/i.test(v), "Must start with http:// or https://").default("");
const bool = z.preprocess((v) => v === "on" || v === "1" || v === "true", z.boolean());

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  title: txt(120), specialization: txt(120), company: txt(120), location: txt(120),
  years_exp: z.coerce.number().int().min(0).max(60).default(0),
  employment_status: z.enum(["employed", "freelance", "seeking", "studying"]),
  available: bool,
  bio: txt(5000), summary: txt(1000), achievements: txt(2000), interests: txt(500),
  linkedin: optUrl, behance: optUrl, website: optUrl,
  email: z.string().trim().max(200).refine((v) => !v || z.string().email().safeParse(v).success, "Invalid email").default(""),
  phone: z.string().trim().max(30).refine((v) => !v || /^[+\d][\d\s\-().]{5,}$/.test(v), "Invalid phone").default(""),
  show_email: bool, show_phone: bool,
});
export const adminProfileSchema = profileSchema.extend({
  verified: bool, featured: bool, status: z.enum(["active", "archived", "pending"]).default("active"),
  top_rank: z.coerce.number().int().min(1).max(99).optional().or(z.literal("").transform(() => undefined)), top_note: txt(200),
  course_id: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  batch_id: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  graduation_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
});
export const experienceSchema = z.object({
  company: z.string().trim().min(1).max(120), position: z.string().trim().min(1).max(120),
  start_date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/), end_date: z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/).optional().or(z.literal("").transform(() => undefined)),
  is_current: bool, responsibilities: txt(1500), achievements: txt(1000),
});
export const projectSchema = z.object({
  title: z.string().trim().min(2).max(140), description: txt(4000), category: z.string().trim().max(60).default(""),
  kind: z.enum(["course", "professional"]),
  course_id: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
  software: z.string().max(400).default(""), completed_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)),
  links: z.string().max(1500).default(""),
});
export const parseLinks = (raw: string) => raw.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 8).map((l) => {
  const [a, ...b] = l.includes("|") ? l.split("|") : ["Link", l];
  return { label: a.trim().slice(0, 60) || "Link", url: b.join("|").trim().slice(0, 300) };
}).filter((l) => /^https?:\/\/[^\s]+$/i.test(l.url));
export const parseList = (raw: string, max = 20) => [...new Set(raw.split(",").map((s) => s.trim()).filter(Boolean))].slice(0, max).map((s) => s.slice(0, 40));
export const fileOf = (fd: FormData, k: string): File | null => { const f = fd.get(k); return f instanceof File && f.size > 0 ? f : null; };
export const filesOf = (fd: FormData, k: string): File[] => fd.getAll(k).filter((f): f is File => f instanceof File && f.size > 0);
export type Result = { ok?: boolean; error?: string; info?: string; secret?: string };
export const firstError = (e: z.ZodError) => { const i = e.issues[0]; return `${i.path.join(".") || "form"}: ${i.message}`; };
