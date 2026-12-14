import { ProfileFields } from "./ProfileFields";
import { ActionForm } from "./ActionForm";
import { saveGraduate } from "@/lib/actions/admin";
import type { Grad } from "@/lib/queries";

export function AdminGraduateForm({ g, courses, batches }: { g?: Grad; courses: { id: number; name_en: string }[]; batches: { id: number; name: string; course_name: string }[] }) {
  return (
    <ActionForm action={saveGraduate} submit={g ? "Save graduate" : "Create graduate"}>
      {g && <input type="hidden" name="id" value={g.id} />}
      <ProfileFields g={g} admin />
      <fieldset className="space-y-5 mt-10"><legend className="eyebrow mb-4">Academy & administration</legend>
        <div className="grid sm:grid-cols-3 gap-5">
          <div><label className="label" htmlFor="a-course">Course</label><select id="a-course" name="course_id" defaultValue={g?.course_id ?? ""} className="field"><option value="">—</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
          <div><label className="label" htmlFor="a-batch">Batch</label><select id="a-batch" name="batch_id" defaultValue={g?.batch_id ?? ""} className="field"><option value="">—</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.course_name} · {b.name}</option>)}</select></div>
          <div><label className="label" htmlFor="a-gd">Graduation date</label><input id="a-gd" type="date" name="graduation_date" defaultValue={g?.graduation_date ?? ""} className="field" /></div>
          <div><label className="label" htmlFor="a-st">Profile status</label><select id="a-st" name="status" defaultValue={g?.status ?? "active"} className="field"><option value="active">Active</option><option value="archived">Archived</option><option value="pending">Pending (hidden until first approval)</option></select></div>
          <div><label className="label" htmlFor="a-tr">Top Students rank (blank = not listed)</label><input id="a-tr" type="number" min={1} max={99} name="top_rank" defaultValue={g?.top_rank ?? ""} className="field" /></div>
          <div><label className="label" htmlFor="a-tn">Top Students note</label><input id="a-tn" name="top_note" maxLength={200} defaultValue={g?.top_note ?? ""} className="field" /></div>
        </div>
        <div className="flex flex-wrap gap-8">
          <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="verified" defaultChecked={!!g?.verified} className="accent-[#C9341D] w-4 h-4" />Verified graduate</label>
          <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="featured" defaultChecked={!!g?.featured} className="accent-[#C9341D] w-4 h-4" />Featured on homepage</label>
          {!g && <label className="flex gap-3 items-center text-sm"><input type="checkbox" name="create_login" className="accent-[#C9341D] w-4 h-4" />Create login (uses email above)</label>}
        </div>
      </fieldset>
    </ActionForm>
  );
}
