import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, Trash2, Mail } from "lucide-react";
import { requireGraduate } from "@/lib/auth";
import { all, get } from "@/lib/db";
import { getGraduateById, graduateSkills, graduateExperience, graduateProjects } from "@/lib/queries";
import { ProfileFields } from "@/components/ProfileFields";
import { ActionForm, ActionButton } from "@/components/ActionForm";
import { SkillsEditor } from "@/components/SkillsEditor";
import { ProjectForm } from "@/components/ProjectForm";
import { EmptyState } from "@/components/ui";
import { bi, st } from "@/lib/bi";
import { updateProfile, addExperience, deleteExperience, saveProject, deleteProject, markMessagesRead, changePassword } from "@/lib/actions/graduate";

export const metadata: Metadata = { title: "My Profile", robots: { index: false } };
export const dynamic = "force-dynamic";
const TABS = [["profile", "Profile", "الملف"], ["experience", "Experience", "الخبرات"], ["skills", "Skills", "المهارات"], ["projects", "Projects", "المشاريع"], ["messages", "Messages", "الرسائل"]] as const;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ tab?: string; edit?: string; new?: string }> }) {
  const u = await requireGraduate(); const b = await bi();
  const sp = await searchParams; const tab = TABS.some(([k]) => k === sp.tab) ? sp.tab! : "profile";
  const g = (await getGraduateById(u.graduate_id))!;
  const courses = await all<{ id: number; name_en: string }>("SELECT id,name_en FROM courses ORDER BY name_en");
  const msgs = await all<any>("SELECT * FROM messages WHERE graduate_id=? ORDER BY id DESC LIMIT 100", g.id);
  const draft = await get<any>("SELECT * FROM profile_drafts WHERE graduate_id=?", g.id);
  const unread = msgs.filter((m) => !m.read).length;
  const projects = [...(await graduateProjects(g.id, "course", false)), ...(await graduateProjects(g.id, "professional", false))];
  const editing = sp.edit ? projects.find((p: any) => p.id === Number(sp.edit)) : undefined;
  const badge = (s: string) => s === "approved" ? "badge-ok" : s === "rejected" ? "badge-err" : "badge-warn";
  return (
    <div className="wrap section">
      <header className="flex flex-wrap items-end justify-between gap-6 mb-10">
        <div><p className="eyebrow mb-3">{b("Graduate dashboard", "لوحة الخريج")}</p><h1 className="display text-5xl md:text-7xl">{g.full_name}</h1>
          <p className="text-muted mt-2 text-sm">{g.verified ? b("✓ Verified by the academy", "✓ موثّق من الأكاديمية") : b("Awaiting academy verification", "بانتظار توثيق الأكاديمية")} · {g.status === "active" ? b("Profile is public", "الملف ظاهر للعامة") : g.status === "pending" ? b("Profile hidden until the supervisor approves your first submission", "الملف مخفي حتى يعتمد المشرف أول تعديل ترسله") : b("Profile archived (hidden)", "الملف مؤرشف (مخفي)")}</p></div>
        <Link href={`/graduates/${g.slug}`} target="_blank" className="btn btn-line"><ExternalLink size={15} />{b("Preview public profile", "معاينة الملف العام")}</Link>
      </header>
      <nav className="flex gap-1 border-b border-divider mb-10 overflow-x-auto" aria-label={b("Dashboard sections", "أقسام اللوحة")}>
        {TABS.map(([k, l, la]) => <Link key={k} href={`/dashboard?tab=${k}`} aria-current={tab === k ? "page" : undefined} className={`px-5 py-3 text-xs font-bold uppercase tracking-[.16em] whitespace-nowrap border-b-2 -mb-px ${tab === k ? "border-orange text-orange" : "border-transparent text-ink2 hover:text-ink"}`}>{b(l, la)}{k === "messages" && unread > 0 && <span className="ms-2 bg-red text-white px-1.5">{unread}</span>}</Link>)}
      </nav>

      {tab === "profile" && (
        <div className="grid xl:grid-cols-[1fr_380px] gap-14">
          <div className="space-y-6">
            {draft?.status === "pending" && <p className="card p-4 text-sm border-orange text-orange" role="status">{b("Your changes are waiting for supervisor review. They go public once approved.", "تعديلاتك بانتظار مراجعة المشرف، وستظهر للعامة بعد اعتمادها.")}</p>}
            {draft?.status === "rejected" && <p className="card p-4 text-sm text-[#e26a6a]" role="alert"><b>{b("Changes rejected.", "رُفضت التعديلات.")}</b> {draft.note} — {b("update and resubmit below.", "عدّلها وأعد إرسالها بالأسفل.")}</p>}
            {!draft && g.review_note && <p className="card p-4 text-sm text-orange" role="status"><b>{b("Approved with edits by the supervisor:", "اعتمدها المشرف بعد التعديل:")}</b> {g.review_note}</p>}
            <ActionForm action={updateProfile} submit={b("Submit for review", "إرسال للمراجعة")}><ProfileFields g={draft ? { ...g, ...JSON.parse(draft.data), photo: draft.photo ?? g.photo, cover: draft.cover ?? g.cover } : g} /></ActionForm>
          </div>
          <div className="card p-6 self-start">
            <h2 className="eyebrow mb-5">{b("Change password", "تغيير كلمة المرور")}</h2>
            <ActionForm action={changePassword} submit={b("Update password", "تحديث كلمة المرور")}>
              <div><label className="label" htmlFor="cur">{b("Current password", "كلمة المرور الحالية")}</label><input id="cur" name="current" type="password" autoComplete="current-password" required className="field" /></div>
              <div><label className="label" htmlFor="nw">{b("New password", "كلمة المرور الجديدة")}</label><input id="nw" name="next" type="password" autoComplete="new-password" required minLength={10} className="field" /></div>
            </ActionForm>
          </div>
        </div>
      )}

      {tab === "experience" && (
        <div className="grid lg:grid-cols-2 gap-14">
          <div className="space-y-4">
            {(await graduateExperience(g.id, true)).map((e: any) => (
              <div key={e.id} className="card p-5 flex gap-4 justify-between">
                <div><p className="font-bold">{e.position}</p><p className="text-orange text-sm">{e.company}</p><p className="text-xs text-muted mt-1">{e.start_date} → {e.is_current ? b("Present", "حتى الآن") : e.end_date}{e.status === "pending" ? b(" · awaiting review", " · بانتظار المراجعة") : ""}</p></div>
                <ActionButton action={deleteExperience} args={[e.id]} confirm={b("Delete this entry?", "حذف هذه الخبرة؟")} className="text-muted hover:text-orange p-2 self-start" label={b("Delete", "حذف")}><Trash2 size={16} /></ActionButton>
              </div>
            ))}
            {!(await graduateExperience(g.id, true)).length && <EmptyState title={b("No experience yet", "لا توجد خبرات بعد")} desc={b("Add your first role using the form.", "أضف أول خبرة لك من النموذج.")} />}
          </div>
          <ActionForm action={addExperience} submit={b("Add experience", "إضافة الخبرة")} resetOnOk className="card p-6 space-y-4 self-start">
            <h2 className="eyebrow">{b("Add work experience", "إضافة خبرة عملية")}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="label" htmlFor="x-c">{b("Company", "الشركة")}</label><input id="x-c" name="company" required className="field" /></div>
              <div><label className="label" htmlFor="x-p">{b("Position", "المنصب")}</label><input id="x-p" name="position" required className="field" /></div>
              <div><label className="label" htmlFor="x-s">{b("Start (YYYY-MM)", "البداية (سنة-شهر)")}</label><input id="x-s" name="start_date" type="month" required className="field" /></div>
              <div><label className="label" htmlFor="x-e">{b("End (YYYY-MM)", "النهاية (سنة-شهر)")}</label><input id="x-e" name="end_date" type="month" className="field" /></div>
            </div>
            <label className="flex items-center gap-3 text-sm"><input type="checkbox" name="is_current" className="accent-[#C9341D] w-4 h-4" />{b("I currently work here", "أعمل هنا حالياً")}</label>
            <div><label className="label" htmlFor="x-r">{b("Responsibilities", "المسؤوليات")}</label><textarea id="x-r" name="responsibilities" className="field" rows={3} /></div>
            <div><label className="label" htmlFor="x-a">{b("Achievements", "الإنجازات")}</label><textarea id="x-a" name="achievements" className="field" rows={2} /></div>
          </ActionForm>
        </div>
      )}

      {tab === "skills" && <SkillsEditor initial={(await graduateSkills(g.id)).map((s) => ({ name: s.name, level: s.level }))} />}

      {tab === "projects" && (
        sp.new || editing ? (
          <div className="max-w-3xl"><Link href="/dashboard?tab=projects" className="text-sm text-ink2 hover:text-orange">{b("← Back to projects", "→ العودة للمشاريع")}</Link>
            <h2 className="display text-4xl my-6">{editing ? b("Edit project", "تعديل المشروع") : b("New project", "مشروع جديد")}</h2>
            <ActionForm action={saveProject} submit={b("Submit for review", "إرسال للمراجعة")}><ProjectForm p={editing} courses={courses} /></ActionForm></div>
        ) : (
          <div>
            <Link href="/dashboard?tab=projects&new=1" className="btn btn-red mb-8">+ {b("New project", "مشروع جديد")}</Link>
            {projects.length ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{projects.map((p: any) => (
              <div key={p.id} className="card">
                <img src={p.cover ?? ""} alt="" className="aspect-[16/10] w-full object-cover" loading="lazy" />
                <div className="p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2"><h3 className="font-bold truncate">{p.title}</h3><span className={`chip ${badge(p.status)} capitalize`}>{st(b, p.status)}</span></div>
                  {p.reject_reason && <p className="text-xs text-[#e26a6a]">{b("Rejected:", "مرفوض:")} {p.reject_reason}</p>}
                  {p.staff_edited && p.review_note && <p className="text-xs text-orange">{b("Edited by supervisor:", "عدّله المشرف:")} {p.review_note}</p>}
                  <div className="flex gap-2"><Link href={`/dashboard?tab=projects&edit=${p.id}`} className="btn btn-line btn-sm">{b("Edit", "تعديل")}</Link>
                    <ActionButton action={deleteProject} args={[p.id]} confirm={b("Delete this project permanently?", "حذف هذا المشروع نهائياً؟")} className="btn btn-danger btn-sm"><Trash2 size={14} /></ActionButton></div>
                </div>
              </div>))}</div> : <EmptyState title={b("No projects yet", "لا توجد مشاريع بعد")} desc={b("Upload your first project — it will be reviewed by the academy before going public.", "ارفع أول مشروع لك، وستراجعه الأكاديمية قبل نشره.")} />}
          </div>
        )
      )}

      {tab === "messages" && (
        <div className="max-w-3xl space-y-4">
          {unread > 0 && <ActionButton action={markMessagesRead} args={[]} className="btn btn-line btn-sm">{b("Mark all as read", "تحديد الكل كمقروء")}</ActionButton>}
          {msgs.map((m) => <div key={m.id} className="card p-5" style={m.read ? undefined : { borderInlineStart: "3px solid var(--orange)" }}>
            <div className="flex justify-between gap-3 text-sm"><b>{m.from_name}</b><span className="text-muted text-xs">{m.created_at}</span></div>
            <a href={`mailto:${m.from_email}`} className="text-orange text-sm inline-flex items-center gap-2"><Mail size={13} />{m.from_email}</a>
            <p dir="auto" className="text-ink2 mt-3 whitespace-pre-line text-sm text-start">{m.body}</p></div>)}
          {!msgs.length && <EmptyState title={b("No messages", "لا توجد رسائل")} desc={b("Messages sent through your public profile appear here.", "تظهر هنا الرسائل المرسلة عبر ملفك العام.")} />}
        </div>
      )}
    </div>
  );
}
