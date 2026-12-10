import Link from "next/link";
import { BadgeCheck, Star, Archive, ArchiveRestore, KeyRound, Pencil } from "lucide-react";
import { all, get } from "@/lib/db";
import { ActionButton } from "@/components/ActionForm";
import { setGraduateFlag, createGraduateAccount } from "@/lib/actions/admin";
import { EmptyState } from "@/components/ui";

export const metadata = { title: "Graduates" };
export default async function AdminGraduates({ searchParams }: { searchParams: Promise<{ q?: string; f?: string; page?: string }> }) {
  const sp = await searchParams; const page = Math.max(1, Number(sp.page) || 1), size = 25;
  const w: string[] = ["1=1"]; const p: (string | number)[] = [];
  if (sp.q) { const l = `%${sp.q.replace(/[%_]/g, "")}%`; w.push("(g.full_name ILIKE ? OR g.email ILIKE ? OR g.company ILIKE ?)"); p.push(l, l, l); }
  if (sp.f === "unverified") w.push("g.verified=0"); if (sp.f === "archived") w.push("g.status='archived'"); if (sp.f === "featured") w.push("g.featured=1");
  const total = (await get<{ n: number }>(`SELECT COUNT(*) n FROM graduates g WHERE ${w.join(" AND ")}`, ...p))!.n;
  const rows = await all<any>(`SELECT g.*, c.name_en course, (SELECT COUNT(*) FROM users u WHERE u.graduate_id=g.id) has_user FROM graduates g LEFT JOIN courses c ON c.id=g.course_id WHERE ${w.join(" AND ")} ORDER BY g.id DESC LIMIT ${size} OFFSET ${(page - 1) * size}`, ...p);
  const pages = Math.ceil(total / size);
  const q = (o: Record<string, string>) => `/admin/graduates?${new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(sp.f ? { f: sp.f } : {}), ...o })}`;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4"><h1 className="display text-5xl md:text-7xl">Graduates</h1><Link href="/admin/graduates/new" className="btn btn-red">+ Add graduate</Link></div>
      <form className="flex gap-3 flex-wrap"><input name="q" defaultValue={sp.q} placeholder="Search name, email, company" className="field max-w-sm" aria-label="Search" />
        <select name="f" defaultValue={sp.f ?? ""} className="field max-w-[200px]" aria-label="Filter"><option value="">All</option><option value="unverified">Unverified</option><option value="featured">Featured</option><option value="archived">Archived</option></select>
        <button className="btn btn-line">Filter</button></form>
      {rows.length ? (
        <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>Graduate</th><th>Course</th><th>Status</th><th>Flags</th><th>Actions</th></tr></thead><tbody>
          {rows.map((g) => (
            <tr key={g.id}>
              <td><Link href={`/admin/graduates/${g.id}`} className="font-semibold hover:text-orange">{g.full_name}</Link><p className="text-xs text-muted">{g.email ?? "no email"}{g.is_sample ? " · SAMPLE" : ""}</p></td>
              <td className="text-ink2">{g.course ?? "—"}<p className="text-xs text-muted">{g.graduation_date?.slice(0, 4)}</p></td>
              <td><span className={`chip ${g.status === "active" ? "badge-ok" : "badge-warn"}`}>{g.status}</span></td>
              <td><div className="flex gap-2 text-xs">{g.verified ? <span className="chip chip-on">verified</span> : <span className="chip">unverified</span>}{g.featured ? <span className="chip chip-on">featured</span> : null}</div></td>
              <td><div className="flex gap-2 flex-wrap">
                <Link href={`/admin/graduates/${g.id}`} className="btn btn-line btn-sm" aria-label="Edit"><Pencil size={14} /></Link>
                <ActionButton action={setGraduateFlag} args={[g.id, "verified"]} label={g.verified ? "Unverify" : "Verify"}><BadgeCheck size={14} className={g.verified ? "text-orange" : ""} /></ActionButton>
                <ActionButton action={setGraduateFlag} args={[g.id, "featured"]} label={g.featured ? "Unfeature" : "Feature"}><Star size={14} className={g.featured ? "text-orange" : ""} /></ActionButton>
                {g.status === "active" ? <ActionButton action={setGraduateFlag} args={[g.id, "archived"]} confirm={`Archive ${g.full_name}? Their profile is hidden and login disabled.`} label="Archive"><Archive size={14} /></ActionButton>
                  : <ActionButton action={setGraduateFlag} args={[g.id, "active"]} label="Restore"><ArchiveRestore size={14} /></ActionButton>}
                {!g.has_user && <ActionButton action={createGraduateAccount} args={[g.id]} label="Create login"><KeyRound size={14} /></ActionButton>}
              </div></td>
            </tr>))}
        </tbody></table></div>
      ) : <EmptyState title="No graduates" desc="Adjust the filter or add a graduate." />}
      {pages > 1 && <div className="flex gap-2 flex-wrap">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <Link key={n} href={q({ page: String(n) })} className={`btn btn-sm ${n === page ? "btn-red" : "btn-line"}`}>{n}</Link>)}</div>}
      <p className="text-xs text-muted">{total} total</p>
    </div>
  );
}
