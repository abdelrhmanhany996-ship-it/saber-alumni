import { all } from "@/lib/db";
import { ActionForm, ActionButton } from "@/components/ActionForm";
import { addCourse, addBatch, deleteBatch } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { Trash2 } from "lucide-react";
export const metadata = { title: "Courses & batches" };
export default async function Courses() {
  const u = await requireStaff();
  const courses = await all<any>("SELECT c.*, (SELECT COUNT(*) FROM graduates g WHERE g.course_id=c.id) grads FROM courses c ORDER BY name_en");
  const batches = await all<any>("SELECT b.*, (SELECT COUNT(*) FROM graduates g WHERE g.batch_id=b.id) grads FROM batches b ORDER BY graduation_date DESC");
  return (
    <div className="space-y-10">
      <h1 className="display text-5xl md:text-7xl">Courses & batches</h1>
      <div className="grid xl:grid-cols-2 gap-8">
        <ActionForm action={addCourse} submit="Add course" resetOnOk className="card p-6 space-y-4"><h2 className="eyebrow">New course</h2>
          <div><label className="label" htmlFor="c-en">Name (English)</label><input id="c-en" name="name_en" required className="field" /></div>
          <div><label className="label" htmlFor="c-ar">Name (Arabic)</label><input id="c-ar" name="name_ar" dir="rtl" className="field" /></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="label" htmlFor="c-sp">Specialization</label><input id="c-sp" name="specialization" required className="field" /></div><div><label className="label" htmlFor="c-in">Instructor</label><input id="c-in" name="instructor" className="field" /></div></div>
        </ActionForm>
        <ActionForm action={addBatch} submit="Add batch" resetOnOk className="card p-6 space-y-4"><h2 className="eyebrow">New graduation batch</h2>
          <div><label className="label" htmlFor="b-c">Course</label><select id="b-c" name="course_id" required className="field">{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
          <div className="grid grid-cols-2 gap-4"><div><label className="label" htmlFor="b-n">Batch name</label><input id="b-n" name="name" required placeholder="Batch 2027" className="field" /></div><div><label className="label" htmlFor="b-d">Graduation date</label><input id="b-d" type="date" name="graduation_date" required className="field" /></div></div>
        </ActionForm>
      </div>
      <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>Course</th><th>Specialization</th><th>Instructor</th><th>Graduates</th><th>Batches</th></tr></thead><tbody>
        {courses.map((c) => <tr key={c.id}><td><b>{c.name_en}</b><p className="text-xs text-muted" dir="rtl">{c.name_ar}</p></td><td className="text-ink2">{c.specialization}</td><td className="text-ink2">{c.instructor}</td><td>{c.grads}</td>
          <td><div className="flex flex-wrap gap-2">{batches.filter((b) => b.course_id === c.id).map((b) => <span key={b.id} className="chip">{b.name} · {b.graduation_date} · {b.grads}{u.role === "admin" && <ActionButton action={deleteBatch} args={[b.id]} confirm="Delete this batch?" className="text-muted hover:text-orange" label="Delete batch"><Trash2 size={12} /></ActionButton>}</span>)}</div></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
