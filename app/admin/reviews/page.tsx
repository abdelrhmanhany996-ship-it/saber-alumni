import Link from "next/link";
import { bi, type Bi } from "@/lib/bi";
import { Check } from "lucide-react";
import { all } from "@/lib/db";
import { ActionButton } from "@/components/ActionForm";
import { reviewProfile, reviewExperience } from "@/lib/actions/admin";
import { EditApproveProfile, RejectProfile } from "@/components/ReviewDialogs";
import { EmptyState } from "@/components/ui";
export const metadata = { title: "Reviews" };

const fieldsOf = (b: Bi): [string, string][] => [["full_name", b("Name", "الاسم")], ["title", b("Job title", "المسمى الوظيفي")], ["specialization", b("Specialization", "التخصص")], ["company", b("Company", "الشركة")], ["location", b("Location", "الموقع")], ["years_exp", b("Years", "سنوات الخبرة")],
  ["employment_status", b("Status", "الحالة الوظيفية")], ["bio", b("Biography", "النبذة")], ["summary", b("Summary", "الملخص")], ["achievements", b("Achievements", "الإنجازات")], ["interests", b("Interests", "الاهتمامات")], ["linkedin", "LinkedIn"], ["behance", "Behance"], ["website", b("Website", "الموقع الإلكتروني")], ["email", b("Email", "البريد الإلكتروني")], ["phone", b("Phone", "الهاتف")]];

export default async function Reviews() {
  const b = await bi(); const FIELDS = fieldsOf(b);
  const drafts = await all<any>(`SELECT d.*, g.full_name AS cur_name, g.slug, g.status AS gstatus, g.title AS g_title, g.specialization AS g_spec, g.company AS g_company, g.location AS g_location, g.years_exp AS g_years,
    g.employment_status AS g_es, g.bio AS g_bio, g.summary AS g_summary, g.achievements AS g_ach, g.interests AS g_int, g.linkedin AS g_li, g.behance AS g_be, g.website AS g_web, g.email AS g_email, g.phone AS g_phone
    FROM profile_drafts d JOIN graduates g ON g.id=d.graduate_id WHERE d.status='pending' ORDER BY d.submitted_at`);
  const exps = await all<any>("SELECT e.*, g.full_name FROM experiences e JOIN graduates g ON g.id=e.graduate_id WHERE e.status='pending' ORDER BY e.id");
  return (
    <div className="space-y-10">
      <div><h1 className="display text-5xl md:text-7xl">{b("Reviews", "المراجعات")}</h1>
        <p className="text-ink2 mt-2 max-w-2xl text-sm">{b("Graduates' profile changes and experience entries stay hidden until approved. Approve as-is, edit & approve (a comment is required and shown to the graduate), or reject with a reason. Projects are reviewed in", "تعديلات الخريجين على ملفاتهم وخبراتهم تظل مخفية حتى تُعتمد. يمكنك الاعتماد كما هي، أو التعديل ثم الاعتماد (مع تعليق إلزامي يظهر للخريج)، أو الرفض مع ذكر السبب. تُراجَع المشاريع في صفحة")} <Link href="/admin/projects" className="text-orange">{b("Project review", "مراجعة المشاريع")}</Link>.</p></div>

      <section className="space-y-4"><h2 className="eyebrow">{b("Profile submissions", "تعديلات الملفات")} ({drafts.length})</h2>
        {drafts.length ? drafts.map((d) => {
          const nw = JSON.parse(d.data); const cur: Record<string, any> = { full_name: d.cur_name, title: d.g_title, specialization: d.g_spec, company: d.g_company, location: d.g_location, years_exp: d.g_years, employment_status: d.g_es, bio: d.g_bio, summary: d.g_summary, achievements: d.g_ach, interests: d.g_int, linkedin: d.g_li, behance: d.g_be, website: d.g_web, email: d.g_email, phone: d.g_phone };
          const changed = FIELDS.filter(([k]) => String(nw[k] ?? "") !== String(cur[k] ?? ""));
          return (
            <div key={d.graduate_id} className="card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><p className="font-bold text-lg">{d.cur_name}</p><p className="text-xs text-muted">{b("Submitted", "أُرسل في")} {d.submitted_at}{d.gstatus === "pending" ? b(" · first submission (profile hidden until approved)", " · أول إرسال (الملف مخفي حتى الاعتماد)") : ""}{d.photo ? b(" · new photo", " · صورة جديدة") : ""}{d.cover ? b(" · new cover", " · غلاف جديد") : ""}{d.cv ? b(" · new CV", " · سيرة ذاتية جديدة") : ""}</p></div>
                <div className="flex gap-2 flex-wrap">
                  <ActionButton action={reviewProfile} args={[d.graduate_id, "approve"]} className="btn btn-red btn-sm"><Check size={14} />{b("Approve", "اعتماد")}</ActionButton>
                  <EditApproveProfile g={{ id: d.graduate_id, ...nw }} />
                  <RejectProfile id={d.graduate_id} />
                </div>
              </div>
              {d.photo && <img src={d.photo} alt="" className="w-20 h-24 object-cover border border-line" />}
              <div className="grid gap-2 text-sm">{changed.length ? changed.map(([k, l]) => (
                <div key={k} className="grid sm:grid-cols-[130px_1fr_1fr] gap-3 border-t border-divider pt-2"><span className="text-muted">{l}</span>
                  <span dir="auto" className="text-muted line-through whitespace-pre-line text-start">{String(cur[k] ?? "") || "—"}</span><span dir="auto" className="whitespace-pre-line text-start">{String(nw[k] ?? "") || "—"}</span></div>)) : <p className="text-muted">{b("Only images or privacy toggles changed.", "تغيّرت الصور أو إعدادات الخصوصية فقط.")}</p>}</div>
            </div>);
        }) : <EmptyState title={b("No profile submissions", "لا توجد تعديلات ملفات")} desc={b("Nothing is waiting for review.", "لا يوجد شيء بانتظار المراجعة.")} />}
      </section>

      <section className="space-y-4"><h2 className="eyebrow">{b("Experience entries", "الخبرات العملية")} ({exps.length})</h2>
        {exps.length ? <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>{b("Graduate", "الخريج")}</th><th>{b("Role", "المنصب")}</th><th>{b("Period", "الفترة")}</th><th>{b("Actions", "الإجراءات")}</th></tr></thead><tbody>
          {exps.map((e) => <tr key={e.id}><td className="font-semibold">{e.full_name}</td><td>{e.position}<p className="text-xs text-orange">{e.company}</p></td><td className="text-ink2 text-xs">{e.start_date} → {e.is_current ? b("Present", "حتى الآن") : e.end_date}</td>
            <td><div className="flex gap-2"><ActionButton action={reviewExperience} args={[e.id, "approve"]} className="btn btn-red btn-sm">{b("Approve", "اعتماد")}</ActionButton><ActionButton action={reviewExperience} args={[e.id, "reject"]} confirm={b("Reject and remove this entry?", "رفض هذه الخبرة وحذفها؟")} className="btn btn-danger btn-sm">{b("Reject", "رفض")}</ActionButton></div></td></tr>)}
        </tbody></table></div> : <EmptyState title={b("No experience entries", "لا توجد خبرات بانتظار المراجعة")} desc={b("Nothing is waiting for review.", "لا يوجد شيء بانتظار المراجعة.")} />}
      </section>
    </div>
  );
}
