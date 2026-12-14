import { currentUser } from "@/lib/auth";
import { all, audit } from "@/lib/db";

const esc = (v: unknown) => { let s = v == null ? "" : String(v); if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export async function GET(req: Request) {
  const u = await currentUser();
  if (!u || (u.role !== "admin" && u.role !== "supervisor")) return new Response("Forbidden", { status: 403 });
  const type = new URL(req.url).searchParams.get("type") === "projects" ? "projects" : "graduates";
  const rows = type === "graduates"
    ? await all<any>(`SELECT g.id,g.full_name,g.email,g.phone,g.title,g.specialization,g.company,g.location,g.years_exp,g.employment_status,g.available,g.verified,g.featured,g.status,c.name_en AS course,g.graduation_date,g.linkedin,g.behance,g.website FROM graduates g LEFT JOIN courses c ON c.id=g.course_id ORDER BY g.id`)
    : await all<any>(`SELECT p.id,p.title,g.full_name AS graduate,p.kind,p.category,p.status,p.featured,p.completed_at,p.software FROM projects p JOIN graduates g ON g.id=p.graduate_id ORDER BY p.id`);
  audit(u.id, `export.${type}`, String(rows.length));
  const head = Object.keys(rows[0] ?? { id: "" });
  const csv = "﻿" + [head.join(","), ...rows.map((r) => head.map((h) => esc(r[h])).join(","))].join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="saber-${type}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}
