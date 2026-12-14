"use client";
import type { Grad } from "@/lib/queries";
import { Upload } from "lucide-react";
import { useBi } from "./DictProvider";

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
  const b = useBi(); void admin;
  return (
    <div className="space-y-10">
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">{b("Identity", "البيانات الأساسية")}</legend>
        <div className="grid sm:grid-cols-2 gap-5">
          <F label={b("Full name", "الاسم الكامل")} name="full_name" v={g?.full_name} required minLength={2} maxLength={120} />
          <F label={b("Job title", "المسمى الوظيفي")} name="title" v={g?.title} maxLength={120} />
          <F label={b("Specialization", "التخصص")} name="specialization" v={g?.specialization} maxLength={120} />
          <F label={b("Current company", "الشركة الحالية")} name="company" v={g?.company} maxLength={120} />
          <F label={b("Location", "الموقع")} name="location" v={g?.location} maxLength={120} />
          <F label={b("Years of experience", "سنوات الخبرة")} name="years_exp" type="number" min={0} max={60} v={g?.years_exp ?? 0} />
          <div><label className="label" htmlFor="pf-employment_status">{b("Employment status", "الحالة الوظيفية")}</label>
            <select id="pf-employment_status" name="employment_status" defaultValue={g?.employment_status ?? "seeking"} className="field">
              <option value="employed">{b("Employed", "موظف")}</option><option value="freelance">{b("Freelance", "عمل حر")}</option><option value="seeking">{b("Seeking work", "يبحث عن عمل")}</option><option value="studying">{b("Studying", "طالب")}</option>
            </select></div>
        </div>
        <C label={b("Available for work", "متاح للعمل")} name="available" on={g?.available} />
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">{b("About", "نبذة")}</legend>
        <T label={b("Professional biography", "النبذة المهنية")} name="bio" v={g?.bio} rows={7} />
        <T label={b("Career summary", "الملخص المهني")} name="summary" v={g?.summary} rows={3} />
        <T label={b("Professional achievements", "الإنجازات المهنية")} name="achievements" v={g?.achievements} rows={4} />
        <T label={b("Career interests", "الاهتمامات المهنية")} name="interests" v={g?.interests} rows={2} />
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">{b("Links & images", "الروابط والصور")}</legend>
        <div className="grid sm:grid-cols-3 gap-5">
          <F label={b("LinkedIn URL", "رابط LinkedIn")} name="linkedin" v={g?.linkedin} type="url" placeholder="https://" />
          <F label={b("Behance URL", "رابط Behance")} name="behance" v={g?.behance} type="url" placeholder="https://" />
          <F label={b("Personal website", "الموقع الشخصي")} name="website" v={g?.website} type="url" placeholder="https://" />
        </div>
        <div className="grid sm:grid-cols-3 gap-5">
          <U label={b("Profile photo", "الصورة الشخصية")} name="photo" accept="image/jpeg,image/png,image/webp" hint={b("JPG, PNG or WebP · max 8MB · portrait 4:5 works best", "JPG أو PNG أو WebP · بحد أقصى 8MB · يُفضّل مقاس طولي 4:5")} />
          <U label={b("Cover image", "صورة الغلاف")} name="cover" accept="image/jpeg,image/png,image/webp" hint={b("JPG, PNG or WebP · max 8MB · wide 16:9", "JPG أو PNG أو WebP · بحد أقصى 8MB · مقاس عريض 16:9")} />
          <U label={b("CV (PDF)", "السيرة الذاتية (PDF)")} name="cv" accept="application/pdf" hint={b("PDF · max 10MB", "PDF · بحد أقصى 10MB")} />
        </div>
      </fieldset>
      <fieldset className="space-y-5"><legend className="eyebrow mb-4">{b("Contact & privacy", "التواصل والخصوصية")}</legend>
        <div className="grid sm:grid-cols-2 gap-5"><F label={b("Email", "البريد الإلكتروني")} name="email" type="email" v={g?.email} /><F label={b("Phone", "الهاتف")} name="phone" v={g?.phone} /></div>
        <div className="grid sm:grid-cols-2 gap-5">
          <C label={b("Show email publicly", "إظهار البريد للزوار")} name="show_email" on={g?.show_email} hint={b("When off, visitors can still message you through the contact form.", "عند الإيقاف، يظل بإمكان الزوار مراسلتك عبر نموذج التواصل.")} />
          <C label={b("Show phone publicly", "إظهار الهاتف للزوار")} name="show_phone" on={g?.show_phone} hint={b("When off, your number is never sent to visitors.", "عند الإيقاف، لا يظهر رقمك للزوار إطلاقاً.")} />
        </div>
      </fieldset>
    </div>
  );
}
