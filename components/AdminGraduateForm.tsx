"use client";
import { ProfileFields } from "./ProfileFields";
import { useBi } from "./DictProvider";
import { ActionForm } from "./ActionForm";
import { saveGraduate } from "@/lib/actions/admin";
import type { Grad } from "@/lib/queries";

export function AdminGraduateForm({ g, courses, batches }: { g?: Grad; courses: { id: number; name_en: string }[]; batches: { id: number; name: string; course_name: string }[] }) {
  const b = useBi();
  return (
    <ActionForm action={saveGraduate} submit={g ? b("Save graduate", "حفظ الخريج") : b("Create graduate", "إنشاء الخريج")}>
      {g && <input type="hidden" name="id" value={g.id} />}
      <ProfileFields g={g} admin />
      <fieldset className="space-y-5 mt-10"><legend className="eyebrow mb-4">{b("Academy & administration", "الأكاديمية والإدارة")}</legend>
        <div className="grid sm:grid-cols-3 gap-5">
          <div><label className="label" htmlFor="a-course">{b("Course", "الدورة")}</label><select id="a-course" name="course_id" defaultValue={g?.course_id ?? ""} className="field"><option value="">—</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
          <div><label className="label" htmlFor="a-batch">{b("Batch", "الدفعة")}</label><select id="a-batch" name="batch_id" defaultValue={g?.batch_id ?? ""} className="field"><option value="">—</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.course_name} · {b.name}</option>)}</select></div>
          <div><label className="label" htmlFor="a-gd">{b("Graduation date", "تاريخ التخرج")}</label><input id="a-gd" type="date" name="graduation_date" defaultValue={g?.graduation_date ?? ""} className="field" /></div>
          <div><label className="label" htmlFor="a-st">{b("Profile status", "حالة الملف")}</label><select id="a-st" name="status" defaultValue={g?.status ?? "active"} className="field"><option value="active">{b("Active", "نشط")}</option><option value="archived">{b("Archived", "مؤرشف")}</option><option value="pending">{b("Pending (hidden until first approval)", "قيد المراجعة (مخفي حتى أول اعتماد)")}</option></select></div>
          <div><label className="label" htmlFor="a-tr">{b("Top Students rank (blank = not listed)", "الترتيب بين المتميزين (فارغ = غير مدرج)")}</label><input id="a-tr" type="number" min={1} max={99} name="top_rank" defaultValue={g?.top_rank ?? ""} className="field" /></div>
          <div><label className="label" htmlFor="a-tn">{b("Top Students note", "ملاحظة المتميزين")}</label><input id="a-tn" name="top_note" maxLength={200} defaultValue={g?.top_note ?? ""} className="field" /></div>
        </div>
        <div className="flex flex-wrap gap-8">
          <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="verified" defaultChecked={!!g?.verified} className="accent-[#C9341D] w-4 h-4" />{b("Verified graduate", "خريج موثّق")}</label>
          <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="featured" defaultChecked={!!g?.featured} className="accent-[#C9341D] w-4 h-4" />{b("Featured on homepage", "مميز في الصفحة الرئيسية")}</label>
          {!g && <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="create_login" className="accent-[#C9341D] w-4 h-4" />{b("Create login (uses email above)", "إنشاء حساب دخول (بالبريد أعلاه)")}</label>}
        </div>
      </fieldset>
    </ActionForm>
  );
}
