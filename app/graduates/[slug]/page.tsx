import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, MapPin, Building2, Clock, CalendarCheck, Globe, Phone, Mail, Download, EyeOff, Award, User } from "lucide-react";
import { getLocale, dict } from "@/lib/i18n";
import { getGraduate, graduateSkills, graduateExperience, graduateAcademy, graduateProjects } from "@/lib/queries";
import { Behance, Linkedin, ProjectCard, statusKey } from "@/components/Cards";
import { ContactModal } from "@/components/ContactModal";
import { CopyButton } from "@/components/CopyButton";
import { Reveal } from "@/components/Reveal";
import { EmptyState, Stars } from "@/components/ui";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const g = await getGraduate((await params).slug);
  if (!g) return {};
  const d = `${g.title}${g.company && g.company !== "—" ? " @ " + g.company : ""} — ${g.summary || g.specialization}`;
  return { title: g.full_name, description: d, openGraph: { title: g.full_name, description: d, type: "profile", images: g.cover ? [g.cover] : undefined }, alternates: { canonical: `/graduates/${g.slug}` } };
}

const fmt = (d: string | null | undefined, locale: string) => d ? new Date(d).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", { month: "short", year: "numeric" }) : "";
const url = (u: string | null) => (u && /^https?:\/\//i.test(u) ? u : null);

export default async function Profile({ params }: { params: Promise<{ slug: string }> }) {
  const g = await getGraduate((await params).slug);
  if (!g) notFound();
  const locale = await getLocale(); const t = await dict(locale);
  const skills = await graduateSkills(g.id), exp = await graduateExperience(g.id), academy = await graduateAcademy(g.id);
  const cp = await graduateProjects(g.id, "course"), pp = await graduateProjects(g.id, "professional");
  const email = g.show_email && g.email ? g.email : null, phone = g.show_phone && g.phone ? g.phone : null;
  const ld = { "@context": "https://schema.org", "@type": "Person", name: g.full_name, jobTitle: g.title, ...(g.company && g.company !== "—" ? { worksFor: { "@type": "Organization", name: g.company } } : {}), alumniOf: { "@type": "Organization", name: "SABER GROUP Academy" }, url: `/graduates/${g.slug}` };
  const Block = ({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) => (
    <Reveal><section id={id} className="mb-16 md:mb-20"><h2 className="display text-4xl md:text-5xl mb-8 flex items-center gap-4"><span className="w-8 h-[3px] bg-red inline-block" />{title}</h2>{children}</section></Reveal>
  );
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <div className="relative h-[42vh] min-h-[280px] md:h-[52vh] overflow-hidden border-b border-divider">
        <img src={g.cover ?? "/api/art/default-cover"} alt="" className="w-full h-full object-cover opacity-80" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
      </div>
      <div className="wrap -mt-28 md:-mt-40 relative">
        <div className="flex flex-col md:flex-row gap-8 md:items-end">
          <img src={g.photo ?? `/api/avatar?name=${encodeURIComponent(g.full_name)}`} alt={g.full_name} width={220} height={275} className="w-40 md:w-[220px] aspect-[4/5] object-cover border border-line bg-card" />
          <div className="flex-1 pb-2">
            <div className="flex flex-wrap gap-2 mb-4">
              {g.verified ? <span className="chip bg-bg text-orange border-orange/60"><BadgeCheck size={14} />{t.verified}</span> : null}
              {g.available ? <span className="chip bg-bg badge-ok">● {t.available}</span> : null}
              <span className="chip bg-bg">{t[statusKey(g.employment_status)]}</span>
            </div>
            <h1 className="display text-6xl md:text-8xl">{g.full_name}</h1>
            <p className="text-orange text-xl font-semibold mt-3">{g.title}</p>
            <div className="flex flex-wrap gap-x-7 gap-y-2 mt-5 text-ink2 text-sm">
              {g.company && g.company !== "—" && <span className="inline-flex items-center gap-2"><Building2 size={15} className="text-muted" />{g.company}</span>}
              {g.location && <span className="inline-flex items-center gap-2"><MapPin size={15} className="text-muted" />{g.location}</span>}
              <span className="inline-flex items-center gap-2"><Clock size={15} className="text-muted" />{g.years_exp} {t.yrs}</span>
              {g.graduation_date && <span className="inline-flex items-center gap-2"><CalendarCheck size={15} className="text-muted" />{t["p.graduated"]} {fmt(g.graduation_date, locale)}</span>}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1fr_360px] gap-14 mt-16">
          <div>
            <Block title={t["p.about"]}>
              <div className="prose-s whitespace-pre-line">{g.bio || "—"}</div>
              {g.summary && <><p className="eyebrow mt-8 mb-2">{t["p.summary"]}</p><p className="text-ink2 leading-relaxed">{g.summary}</p></>}
              {g.achievements && <><p className="eyebrow mt-8 mb-2">{t["p.achievements"]}</p><p className="text-ink2 leading-relaxed whitespace-pre-line">{g.achievements}</p></>}
              {g.interests && <><p className="eyebrow mt-8 mb-2">{t["p.interests"]}</p><p className="text-ink2 leading-relaxed">{g.interests}</p></>}
            </Block>

            <Block title={t["p.career"]}>
              {exp.length ? (
                <ol className="relative border-s border-line ms-2">
                  {exp.map((e: any) => (
                    <li key={e.id} className="ps-8 pb-10 last:pb-0 relative">
                      <span className="absolute -start-[7px] top-1.5 w-3 h-3 border-2" style={{ borderColor: e.is_current ? "var(--orange)" : "var(--border)", background: e.is_current ? "var(--orange)" : "var(--bg)" }} />
                      <p className="text-xs tracking-widest uppercase text-muted">{fmt(e.start_date, locale)} — {e.is_current ? t["p.current"] : fmt(e.end_date, locale)}</p>
                      <h3 className="text-xl font-bold mt-1">{e.position}</h3>
                      <p className="text-orange text-sm mb-3">{e.company}</p>
                      {e.responsibilities && <p className="text-ink2 text-sm leading-relaxed">{e.responsibilities}</p>}
                      {e.achievements && <p className="text-ink2 text-sm leading-relaxed mt-2 flex gap-2"><Award size={15} className="text-orange shrink-0 mt-0.5" />{e.achievements}</p>}
                    </li>
                  ))}
                </ol>
              ) : <p className="text-muted">{t["p.no_exp"]}</p>}
            </Block>

            <Block title={t["p.academy"]}>
              <div className="grid gap-4">
                {academy.map((a: any) => (
                  <div key={a.id} className="card p-6 grid sm:grid-cols-2 gap-4">
                    <div><h3 className="font-bold text-lg">{locale === "ar" && a.name_ar ? a.name_ar : a.name_en}</h3><p className="text-orange text-sm">{a.specialization}</p></div>
                    <dl className="text-sm text-ink2 space-y-1">
                      <div className="flex gap-2"><dt className="text-muted">{t["p.graduated"]}:</dt><dd>{fmt(a.graduation_date, locale)}</dd></div>
                      {a.instr && <div className="flex gap-2"><dt className="text-muted">{t["p.instructor"]}:</dt><dd>{a.instr}</dd></div>}
                      {a.certificate_code && <div className="flex gap-2"><dt className="text-muted">{t["p.certificate"]}:</dt><dd className="font-mono text-xs">{a.certificate_code}</dd></div>}
                    </dl>
                    {a.achievements && <p className="sm:col-span-2 text-sm text-ink2 border-t border-divider pt-3 flex gap-2"><Award size={15} className="text-orange shrink-0 mt-0.5" />{a.achievements}</p>}
                  </div>
                ))}
              </div>
            </Block>

            <Block title={t["p.course_projects"]} id="course-projects">
              {cp.length ? <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">{cp.map((p: any) => <ProjectCard key={p.id} p={p} t={t} />)}</div> : <EmptyState title={t["empty.title"]} desc={t["p.no_projects"]} />}
            </Block>
            <Block title={t["p.pro_projects"]} id="pro-projects">
              {pp.length ? <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2">{pp.map((p: any) => <ProjectCard key={p.id} p={p} t={t} />)}</div> : <EmptyState title={t["empty.title"]} desc={t["p.no_projects"]} />}
            </Block>
          </div>

          <aside className="space-y-8 lg:sticky lg:top-24 self-start">
            <section className="card p-6" aria-labelledby="contact-h">
              <h2 id="contact-h" className="eyebrow mb-5">{t["p.contact"]}</h2>
              <ul className="space-y-4 text-sm">
                <li className="flex items-center gap-3"><Mail size={16} className="text-orange shrink-0" />{email ? <><a href={`mailto:${email}`} className="hover:text-orange break-all flex-1">{email}</a><CopyButton value={email} /></> : <span className="text-muted inline-flex items-center gap-2"><EyeOff size={14} />{t["p.private"]}</span>}</li>
                <li className="flex items-center gap-3"><Phone size={16} className="text-orange shrink-0" />{phone ? <><a href={`tel:${phone.replace(/\s/g, "")}`} className="hover:text-orange flex-1" dir="ltr">{phone}</a><CopyButton value={phone} /></> : <span className="text-muted inline-flex items-center gap-2"><EyeOff size={14} />{t["p.private"]}</span>}</li>
                {url(g.linkedin) && <li className="flex items-center gap-3"><span className="text-orange shrink-0"><Linkedin /></span><a href={url(g.linkedin)!} target="_blank" rel="noopener noreferrer" className="hover:text-orange">LinkedIn</a></li>}
                {url(g.behance) && <li className="flex items-center gap-3"><span className="text-orange shrink-0"><Behance /></span><a href={url(g.behance)!} target="_blank" rel="noopener noreferrer" className="hover:text-orange">Behance</a></li>}
                {url(g.website) && <li className="flex items-center gap-3"><Globe size={16} className="text-orange shrink-0" /><a href={url(g.website)!} target="_blank" rel="noopener noreferrer" className="hover:text-orange break-all">{t["p.website"]}</a></li>}
              </ul>
              <div className="grid gap-3 mt-6">
                <ContactModal graduateId={g.id} name={g.full_name} />
                {g.cv && <a href={g.cv} download className="btn btn-line"><Download size={16} />{t["p.cv"]}</a>}
              </div>
            </section>
            <section className="card p-6" aria-labelledby="skills-h">
              <h2 id="skills-h" className="eyebrow mb-5">{t["p.skills"]}</h2>
              <ul className="space-y-4">{skills.map((s) => <li key={s.id} className="flex items-center justify-between gap-3 text-sm"><Link href={`/graduates?skill=${encodeURIComponent(s.name)}`} className="hover:text-orange">{s.name}</Link><Stars n={s.level} /></li>)}</ul>
              {!skills.length && <p className="text-muted text-sm">—</p>}
            </section>
          </aside>
        </div>
      </div>
    </article>
  );
}
