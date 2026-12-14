import Link from "next/link";
import { bi, st as stl } from "@/lib/bi";
import { Check, X, Star, Undo2 } from "lucide-react";
import { all } from "@/lib/db";
import { ActionButton } from "@/components/ActionForm";
import { moderateProject } from "@/lib/actions/admin";
import { EmptyState } from "@/components/ui";
import { RejectButton } from "@/components/RejectButton";
import { EditApproveProject } from "@/components/ReviewDialogs";
export const metadata = { title: "Project review" };
export default async function AdminProjects({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const st = (await searchParams).status ?? "pending"; const b = await bi();
  const rows = await all<any>(`SELECT p.*, g.full_name FROM projects p JOIN graduates g ON g.id=p.graduate_id WHERE ${st === "all" ? "1=1" : "p.status=?"} ORDER BY p.id DESC LIMIT 100`, ...(st === "all" ? [] : [st]));
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl md:text-7xl">{b("Project review", "مراجعة المشاريع")}</h1>
      <div className="flex gap-2 flex-wrap">{["pending", "approved", "rejected", "all"].map((k) => <Link key={k} href={`/admin/projects?status=${k}`} className={`btn btn-sm capitalize ${st === k ? "btn-red" : "btn-line"}`}>{stl(b, k)}</Link>)}</div>
      {rows.length ? <div className="grid gap-4">{rows.map((p) => (
        <div key={p.id} className="card flex flex-col sm:flex-row gap-5 p-4">
          <img src={p.cover ?? ""} alt="" className="w-full sm:w-56 aspect-[16/10] object-cover border border-line" loading="lazy" />
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3"><div><h2 dir="auto" className="font-bold text-lg text-start">{p.title}</h2><p className="text-sm text-ink2">{p.full_name} · {stl(b, p.kind)} · {p.category || b("uncategorised", "بدون تصنيف")}</p></div>
              <span className={`chip capitalize ${p.status === "approved" ? "badge-ok" : p.status === "rejected" ? "badge-err" : "badge-warn"}`}>{stl(b, p.status)}</span></div>
            <p dir="auto" className="text-sm text-muted mt-2 line-clamp-2 text-start">{p.description}</p>
            {p.review_note && <p className="text-xs text-orange mt-2">{p.staff_edited ? b("Edited by staff — ", "عدّله المشرف — ") : b("Note — ", "ملاحظة — ")}{p.review_note}</p>}
            <p className="text-xs text-muted mt-2">{JSON.parse(p.images).length} {b("images", "صور")}{p.before_img ? b(" · before/after", " · قبل/بعد") : ""}</p>
            <div className="flex gap-2 mt-4 flex-wrap">
              {p.status !== "approved" && <ActionButton action={moderateProject} args={[p.id, "approve"]} className="btn btn-red btn-sm"><Check size={14} />{b("Approve", "اعتماد")}</ActionButton>}
              <EditApproveProject p={p} />
              {p.status !== "rejected" && <RejectButton id={p.id} />}
              {p.status === "approved" && <><ActionButton action={moderateProject} args={[p.id, "feature"]} className="btn btn-line btn-sm"><Star size={14} className={p.featured ? "text-orange" : ""} />{p.featured ? b("Unfeature", "إلغاء التمييز") : b("Feature", "تمييز")}</ActionButton>
                <ActionButton action={moderateProject} args={[p.id, "unapprove"]} className="btn btn-line btn-sm"><Undo2 size={14} />{b("Unpublish", "إلغاء النشر")}</ActionButton>
                <Link href={`/projects/${p.slug}`} target="_blank" className="btn btn-ghost btn-sm">{b("View", "عرض")}</Link></>}
            </div>
          </div>
        </div>))}</div> : <EmptyState title={b("Queue is empty", "لا يوجد شيء للمراجعة")} desc={b(`No ${st} projects.`, `لا توجد مشاريع (${stl(b, st)}).`)} />}
    </div>
  );
}
void X;
