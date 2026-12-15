import { all } from "@/lib/db";
import { bi } from "@/lib/bi";
import { ActionForm, ActionButton } from "@/components/ActionForm";
import { addCourse, addBatch, deleteBatch } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { Trash2 } from "lucide-react";
export const metadata = { title: "Courses & batches" };
export default async function Courses() {
  const u = await requireStaff(); const b = await bi();
  const courses = await all<any>("SELECT c.*, (SELECT COUNT(*) FROM graduates g WHERE g.course_id=c.id) grads FROM courses c ORDER BY name_en");
  const batches = await all<any>("SELECT b.*, (SELECT COUNT(*) FROM graduates g WHERE g.batch_id=b.id) grads FROM batches b ORDER BY graduation_date DESC");
  return (
    <div className="space-y-10">
      <h1 className="display text-5xl md:text-7xl">{b("Courses & batches", "الدورات والدفعات")}</h1>
      <div className="grid xl:grid-cols-2 gap-8">
        <ActionForm action={addCourse} submit={b("Add course", "إضافة دورة")} resetOnOk className="card p-6 space-y-4"><h2 className="eyebrow">{b("New course", "دورة جديدة")}</h2>
          <div><label className="label" htmlFor="c-en">{b("Name (English)", "الاسم (بالإنجليزية)")}</label><input id="c-en" name="name_en" required className="field" /></div>
          <div><label className="label" htmlFor="c-ar">{b("Name (Arabic)", "الاسم (بالعربية)")}</label><input id="c-ar" name="name_ar" dir="rtl" className="field" /></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="label" htmlFor="c-sp">{b("Specialization", "التخصص")}</label><input id="c-sp" name="specialization" required className="field" /></div><div><label className="label" htmlFor="c-in">{b("Instructor", "المدرّب")}</label><input id="c-in" name="instructor" className="field" /></div></div>
        </ActionForm>
        <ActionForm action={addBatch} submit={b("Add batch", "إضافة دفعة")} resetOnOk className="card p-6 space-y-4"><h2 className="eyebrow">{b("New graduation batch", "دفعة تخرج جديدة")}</h2>
          <div><label className="label" htmlFor="b-c">{b("Course", "الدورة")}</label><select id="b-c" name="course_id" required className="field">{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="label" htmlFor="b-n">{b("Batch name", "اسم الدفعة")}</label><input id="b-n" name="name" required placeholder={b("Batch 2027", "دفعة 2027")} className="field" /></div><div><label className="label" htmlFor="b-d">{b("Graduation date", "تاريخ التخرج")}</label><input id="b-d" type="date" name="graduation_date" required className="field" /></div></div>
        </ActionForm>
      </div>
      <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>{b("Course", "الدورة")}</th><th>{b("Specialization", "التخصص")}</th><th>{b("Instructor", "المدرّب")}</th><th>{b("Graduates", "الخريجون")}</th><th>{b("Batches", "الدفعات")}</th></tr></thead><tbody>
        {courses.map((c) => <tr key={c.id}><td><b>{b(c.name_en, c.name_ar || c.name_en)}</b><p className="text-xs text-muted">{b(c.name_ar ?? "", c.name_en)}</p></td><td className="text-ink2">{c.specialization}</td><td className="text-ink2">{c.instructor}</td><td>{c.grads}</td>
          <td><div className="flex flex-wrap gap-2">{batches.filter((x) => x.course_id === c.id).map((x) => <span key={x.id} className="chip">{x.name} · {x.graduation_date} · {x.grads}{u.role === "admin" && <ActionButton action={deleteBatch} args={[x.id]} confirm={b("Delete this batch?", "حذف هذه الدفعة؟")} className="text-muted hover:text-orange" label={b("Delete batch", "حذف الدفعة")}><Trash2 size={12} /></ActionButton>}</span>)}</div></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
