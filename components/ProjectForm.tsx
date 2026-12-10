import { Upload } from "lucide-react";
const today = () => new Date().toISOString().slice(0, 10);
export function ProjectForm({ p, courses }: { p?: any; courses: { id: number; name_en: string }[] }) {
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
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-title">Project title</label><input id="pj-title" name="title" defaultValue={p?.title} required minLength={2} maxLength={140} className="field" /></div>
        <div><label className="label" htmlFor="pj-kind">Type</label><select id="pj-kind" name="kind" defaultValue={p?.kind ?? "course"} className="field"><option value="course">Course project</option><option value="professional">Professional project (post-graduation)</option></select></div>
        <div><label className="label" htmlFor="pj-cat">Category</label><input id="pj-cat" name="category" defaultValue={p?.category} list="cats" placeholder="Residential, Interior…" className="field" /><datalist id="cats">{["Residential", "Commercial", "Hospitality", "Interior", "Exterior", "Landscape", "Concept"].map((c) => <option key={c} value={c} />)}</datalist></div>
        <div><label className="label" htmlFor="pj-course">Course (course projects)</label><select id="pj-course" name="course_id" defaultValue={p?.course_id ?? ""} className="field"><option value="">—</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.name_en}</option>)}</select></div>
        <div><label className="label" htmlFor="pj-date">Completion date</label><input id="pj-date" type="date" name="completed_at" defaultValue={p?.completed_at ?? ""} max={today()} className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-sw">Software used (comma separated)</label><input id="pj-sw" name="software" defaultValue={sw} placeholder="3ds Max, Corona Renderer, Photoshop" className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-desc">Description</label><textarea id="pj-desc" name="description" defaultValue={p?.description} rows={5} maxLength={4000} className="field" /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="pj-links">External links (one per line: Label | https://…)</label><textarea id="pj-links" name="links" defaultValue={links} rows={2} className="field" /></div>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        <File n="cover" label={p ? "Replace cover image" : "Cover image *"} hint="JPG/PNG/WebP · max 8MB" />
        <File n="images" label="Add gallery images" multiple hint="Select multiple · up to 12 per upload" />
        <File n="before_img" label="Before image (optional)" hint="Enables before/after slider" />
        <File n="after_img" label="After image (optional)" hint="Pair with the before image" />
      </div>
      {p?.images?.length > 0 && (
        <fieldset><legend className="label">Gallery — tick to remove</legend>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">{p.images.map((src: string) => <label key={src} className="relative block cursor-pointer"><img src={src} alt="" className="aspect-[4/3] object-cover border border-line" loading="lazy" /><input type="checkbox" name="remove_image" value={src} className="absolute top-2 start-2 accent-[#C9341D] w-4 h-4" /></label>)}</div></fieldset>
      )}
      <p className="text-xs text-muted">Projects are reviewed by the academy before they appear publicly. Editing a published project sends it back for review.</p>
    </div>
  );
}
