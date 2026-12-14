import Link from "next/link";
import { BadgeCheck, MapPin, Building2, Briefcase, GraduationCap } from "lucide-react";
import type { Grad, Project } from "@/lib/queries";
import type { Dict } from "@/lib/i18n";

const Behance = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.8 11.1c1.1-.5 1.7-1.4 1.7-2.8 0-2.7-2-3.3-4.4-3.3H0v13.6h5.4c2.6 0 5-1.2 5-4.1 0-1.7-.9-2.9-2.6-3.4zM3 7.2h1.9c.9 0 1.7.3 1.7 1.4s-.7 1.4-1.6 1.4H3V7.2zm2.2 7.9H3v-3.3h2.3c1.1 0 1.9.4 1.9 1.6 0 1.2-.9 1.7-2 1.7zM19.3 8.4c-3 0-4.9 2.1-4.9 5 0 3 1.8 5 4.9 5 2.4 0 3.8-1.1 4.5-3.3h-2.4c-.2.7-1.1 1.2-2 1.2-1.5 0-2.3-.9-2.4-2.4H24v-.7c0-2.8-1.7-4.8-4.7-4.8zm-2.2 4.2c.1-1.2.9-2 2.2-2 1.2 0 2 .8 2.1 2h-4.3zM15.3 5.6h5.5v1.4h-5.5z" /></svg>
);
export const Linkedin = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.5H3.6V9h3.5v11.5z"/></svg>
);
export { Behance };

export const statusKey = (s: string) => (`st.${s}`) as "st.employed";

export function GraduateCard({ g, t, locale }: { g: Grad; t: Dict; locale: string }) {
  const course = locale === "ar" && g.course_name_ar ? g.course_name_ar : g.course_name;
  return (
    <article className="group relative card cut card-h flex flex-col">
      <div className="relative zoom aspect-[4/5] vignette">
        <img src={g.photo ?? `/api/avatar?name=${encodeURIComponent(g.full_name)}`} alt="" loading="lazy" decoding="async" width={400} height={500} />
        <div className="absolute top-3 start-3 z-10 flex flex-col gap-2 items-start">
          {g.verified ? <span className="chip bg-bg/85 text-orange border-orange/50"><BadgeCheck size={13} />{t.verified}</span> : null}
          {g.available ? <span className="chip bg-bg/85 badge-ok">● {t.available}</span> : null}
        </div>
        <div className="absolute bottom-0 inset-x-0 p-5 z-10">
          <h3 className="display text-3xl md:text-4xl leading-none">{g.full_name}</h3>
          <p className="text-orange text-sm font-semibold mt-2">{g.title}</p>
        </div>
      </div>
      <div className="p-5 flex-1 flex flex-col gap-3 text-sm">
        <p className="text-ink2 flex items-center gap-2"><Briefcase size={14} className="text-muted shrink-0" /> {g.specialization}</p>
        <p className="text-ink2 flex items-center gap-2"><GraduationCap size={14} className="text-muted shrink-0" /> {course} · {t["class"]} {g.graduation_date?.slice(0, 4)}</p>
        <p className="text-ink2 flex items-center gap-2"><Building2 size={14} className="text-muted shrink-0" /> {g.company || "—"}</p>
        <div className="flex flex-wrap gap-2 mt-1">
          <span className="chip">{g.years_exp} {t.yrs}</span>
          <span className={`chip ${g.employment_status === "seeking" ? "chip-on" : ""}`}>{t[statusKey(g.employment_status)]}</span>
        </div>
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-divider">
          <span className="text-xs font-bold uppercase tracking-[.18em] text-orange rtl:tracking-normal rtl:text-sm">{t["view.profile"]} →</span>
          <span className="relative z-20 flex gap-3 text-muted">
            {g.linkedin && <a href={g.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${g.full_name} LinkedIn`} className="hover:text-orange"><Linkedin size={16} /></a>}
            {g.behance && <a href={g.behance} target="_blank" rel="noopener noreferrer" aria-label={`${g.full_name} Behance`} className="hover:text-orange"><Behance /></a>}
          </span>
        </div>
      </div>
      {/* whole-card link; social icons sit above via z-20 */}
      <Link href={`/graduates/${g.slug}`} className="absolute inset-0 z-10" aria-label={`${t["view.profile"]}: ${g.full_name}`} />
    </article>
  );
}

export function ProjectCard({ p, t, priority = false, tall = false }: { p: Project; t: Dict; priority?: boolean; tall?: boolean }) {
  return (
    <article className="group relative">
      <div className={`relative zoom vignette border border-line group-hover:border-orange/60 transition-colors ${tall ? "aspect-[4/5]" : "aspect-[16/11]"}`}>
        <img src={p.cover ?? ""} alt="" loading={priority ? "eager" : "lazy"} decoding="async" />
        <span className="absolute top-3 start-3 z-10 chip bg-bg/85">{p.kind === "course" ? t["pr.course"] : t["pr.pro"]}</span>
        {p.featured ? <span className="absolute top-3 end-3 z-10 chip bg-red text-white border-red">★</span> : null}
        <div className="absolute bottom-0 inset-x-0 p-5 z-10">
          <p className="eyebrow mb-1">{p.category}</p>
          <h3 className="display text-3xl md:text-4xl">{p.title}</h3>
        </div>
      </div>
      <div className="flex items-center gap-3 mt-4">
        <img src={p.g_photo ?? `/api/avatar?name=${encodeURIComponent(p.g_name ?? "")}`} alt="" className="w-8 h-8 object-cover border border-line" width={32} height={32} loading="lazy" />
        <div className="text-sm min-w-0"><p className="truncate">{p.g_name}</p><p className="text-muted text-xs truncate">{p.software.slice(0, 3).join(" · ")}</p></div>
      </div>
      <Link href={`/projects/${p.slug}`} className="absolute inset-0 z-20" aria-label={`${t["view.project"]}: ${p.title}`} />
    </article>
  );
}
