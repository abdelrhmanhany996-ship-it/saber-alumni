import type { Grad } from "@/lib/queries";
import { Upload } from "lucide-react";

const F = ({ label, name, v, type = "text", ...r }: { label: string; name: string; v?: string | number | null; type?: string } & React.InputHTMLAttributes<HTMLInputElement>) => (
  <div><label className="label" htmlFor={`pf-${name}`}>{label}</label><input id={`pf-${name}`} name={name} type={type} defaultValue={v ?? ""} className="field" {...r} /></div>
);
const T = ({ label, name, v, rows = 4 }: { label: string; name: string; v?: string | null; rows?: number }) => (
  <div><label className="label" htmlFor={`pf-${name}`}>{label}</label><textarea id={`pf-${name}`} name={name} rows={rows} defaultValue={v ?? ""} className="field" /></div>
);
const C = ({ label, name, on, hint }: { label: string; name: string; on?: number | boolean; hint?: string }) => (
  <label className="flex items-start gap-3 cursor-pointer"><input type="checkbox" name={name} defaultChecked={!!on} className="accent-[#C9341D] w-4 h-4 mt-1" /><span><span className="text-sm">{label}</span>{hint && <span className="block text-xs text-muted">{hint}</span>}</span></label>
);
const U = ({ label, name, accept, hint }: { label: string; name: string; accept: string; hint: string }) => (
  <div><label className="label" htmlFor={`pf-${name}`}>{label}</label>
    <label className="field flex items-center gap-3 cursor-pointer text-sm text-ink2 hover:border-orange"><Upload size={16} className="text-orange shrink-0" /><input id={`pf-${name}`} type="file" name={name} accept={accept} className="w-full text-xs file:hidden" /></label>
    <p className="text-xs text-muted mt-1">{hint}</p></div>
);

export function ProfileFields({ g, admin }: { g?: Partial<Grad>; admin?: boolean }) {
  return (
    <div className="space-y-10">
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">Identity</legend>
        <div className="grid sm:grid-cols-2 gap-5">
          <F label="Full name" name="full_name" v={g?.full_name} required minLength={2} maxLength={120} />
          <F label="Job title" name="title" v={g?.title} maxLength={120} />
          <F label="Specialization" name="specialization" v={g?.specialization} maxLength={120} />
          <F label="Current company" name="company" v={g?.company} maxLength={120} />
          <F label="Location" name="location" v={g?.location} maxLength={120} />
          <F label="Years of experience" name="years_exp" type="number" min={0} max={60} v={g?.years_exp ?? 0} />
          <div><label className="label" htmlFor="pf-employment_status">Employment status</label>
            <select id="pf-employment_status" name="employment_status" defaultValue={g?.employment_status ?? "seeking"} className="field">
              <option value="employed">Employed</option><option value="freelance">Freelance</option><option value="seeking">Seeking work</option><option value="studying">Studying</option>
            </select></div>
        </div>
        <C label="Available for work" name="available" on={g?.available} />
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">About</legend>
        <T label="Professional biography" name="bio" v={g?.bio} rows={7} />
        <T label="Career summary" name="summary" v={g?.summary} rows={3} />
        <T label="Professional achievements" name="achievements" v={g?.achievements} rows={4} />
        <T label="Career interests" name="interests" v={g?.interests} rows={2} />
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">Links & images</legend>
        <div className="grid sm:grid-cols-3 gap-5">
          <F label="LinkedIn URL" name="linkedin" v={g?.linkedin} type="url" placeholder="https://" />
          <F label="Behance URL" name="behance" v={g?.behance} type="url" placeholder="https://" />
          <F label="Personal website" name="website" v={g?.website} type="url" placeholder="https://" />
        </div>
        <div className="grid sm:grid-cols-3 gap-5">
          <U label="Profile photo" name="photo" accept="image/jpeg,image/png,image/webp" hint="JPG, PNG or WebP · max 8MB · portrait 4:5 works best" />
          <U label="Cover image" name="cover" accept="image/jpeg,image/png,image/webp" hint="JPG, PNG or WebP · max 8MB · wide 16:9" />
          <U label="CV (PDF)" name="cv" accept="application/pdf" hint="PDF · max 10MB" />
        </div>
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">Contact & privacy</legend>
        <div className="grid sm:grid-cols-2 gap-5"><F label="Email" name="email" type="email" v={g?.email} /><F label="Phone" name="phone" v={g?.phone} /></div>
        <div className="grid sm:grid-cols-2 gap-5">
          <C label="Show email publicly" name="show_email" on={g?.show_email} hint="When off, visitors can still message you through the contact form." />
          <C label="Show phone publicly" name="show_phone" on={g?.show_phone} hint="When off, your number is never sent to visitors." />
        </div>
      </fieldset>
    </div>
  );
}
