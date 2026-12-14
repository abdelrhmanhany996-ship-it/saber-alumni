"use client";
import { Upload } from "lucide-react";
import { useBi } from "./DictProvider";
const today = () => new Date().toISOString().slice(0, 10);
export function ProjectForm({ p, courses }: { p?: any; courses: { id: number; name_en: string }[] }) {
  const b = useBi();
  const sw = p?.software ? (typeof p.software === "string" ? JSON.parse(p.software) : p.software).join(", ") : "";
  const links = (p?.links ?? []).map((l: any) => `${l.label} | ${l.url}`).join("\n");
  const File = ({ n, label, multiple, hint }: { n: string; label: string; multiple?: boolean; hint: string }) => (
    <div><label className="label" htmlFor={`pj-${n}`}>{label}</label>
      <label className="field flex items-center gap-3 cursor-pointer text-sm text-ink2 hover:border-orange"><Upload size={16} className="text-orange shrink-0" /><input id={`pj-${n}`} type="file" name={n} multiple={multiple} accept="image/jpeg,image/png,image/webp" className="w-full text-xs file:hidden" /></label>
      <p className="text-xs text-muted mt-1">{hint}</p></div>
  );
  return (
    <div className="space-y-5">
      {p && <input type="hidden" name="id" value={p.id} />}
      <div className="grid sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-title">{b("Project title", "عنوان المشروع")}</label><input id="pj-title" name="title" defaultValue={p?.title} required minLength={2} maxLength={140} className="field" /></div>
        <div><label className="label" htmlFor="pj-kind">{b("Type", "النوع")}</label><select id="pj-kind" name="kind" defaultValue={p?.kind ?? "course"} className="field"><option value="course">{b("Course project", "مشروع دورة")}</option><option value="professional">{b("Professional project (post-graduation)", "مشروع مهني (بعد التخرج)")}</option></select></div>
        <div><label className="label" htmlFor="pj-cat">{b("Category", "التصنيف")}</label><input id="pj-cat" name="category" defaultValue={p?.category} list="cats" placeholder={b("Residential, Interior…", "سكني، داخلي…")} className="field" /><datalist id="cats">{["Residential", "Commercial", "Hospitality", "Interior", "Exterior", "Landscape", "Concept"].map((c) => <option key={c} value={c} />)}</datalist></div>
        <div><label className="label" htmlFor="pj-course">{b("Course (course projects)", "الدورة (لمشاريع الدورات)")}</label><select id="pj-course" name="course_id" defaultValue={p?.course_id ?? ""} className="field"><option value="">—</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
        <div><label className="label" htmlFor="pj-date">{b("Completion date", "تاريخ الإنجاز")}</label><input id="pj-date" type="date" name="completed_at" defaultValue={p?.completed_at ?? ""} max={today()} className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-sw">{b("Software used (comma separated)", "البرامج المستخدمة (افصل بينها بفاصلة)")}</label><input id="pj-sw" name="software" defaultValue={sw} placeholder="3ds Max, Corona Renderer, Photoshop" className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-desc">{b("Description", "الوصف")}</label><textarea id="pj-desc" name="description" defaultValue={p?.description} rows={5} maxLength={4000} className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-links">{b("External links (one per line: Label | https://…)", "روابط خارجية (رابط في كل سطر: الاسم | https://…)")}</label><textarea id="pj-links" name="links" defaultValue={links} rows={2} className="field" /></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <File n="cover" label={p ? b("Replace cover image", "استبدال صورة الغلاف") : b("Cover image *", "صورة الغلاف *")} hint={b("JPG/PNG/WebP · max 8MB", "JPG/PNG/WebP · بحد أقصى 8MB")} />
        <File n="images" label={b("Add gallery images", "إضافة صور للمعرض")} multiple hint={b("Select multiple · up to 12 per upload", "يمكن اختيار عدة صور · حتى 12 صورة في كل رفع")} />
        <File n="before_img" label={b("Before image (optional)", "صورة قبل (اختياري)")} hint={b("Enables before/after slider", "تُفعّل المقارنة قبل/بعد")} />
        <File n="after_img" label={b("After image (optional)", "صورة بعد (اختياري)")} hint={b("Pair with the before image", "تُستخدم مع صورة قبل")} />
      </div>
      {p?.images?.length > 0 && (
        <fieldset><legend className="label">{b("Gallery — tick to remove", "المعرض — حدّد الصور لحذفها")}</legend>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">{p.images.map((src: string) => <label key={src} className="relative block cursor-pointer"><img src={src} alt="" className="aspect-[4/3] object-cover border border-line" loading="lazy" /><input type="checkbox" name="remove_image" value={src} className="absolute top-2 start-2 accent-[#C9341D] w-4 h-4" /></label>)}</div></fieldset>
      )}
      <p className="text-xs text-muted">{b("Projects are reviewed by the academy before they appear publicly. Editing a published project sends it back for review.", "تراجع الأكاديمية المشاريع قبل نشرها. تعديل مشروع منشور يعيده للمراجعة.")}</p>
    </div>
  );
}
