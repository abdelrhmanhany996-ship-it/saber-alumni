import Link from "next/link";
import { ArrowRight, ArrowDown } from "lucide-react";
import { getT, getLocale, dict } from "@/lib/i18n";
import { stats, featuredGraduates, featuredProjects } from "@/lib/queries";
import { Reveal } from "@/components/Reveal";
import { Counter } from "@/components/Counter";
import { GraduateCard, ProjectCard } from "@/components/Cards";
import { SectionHead, EmptyState } from "@/components/ui";
import { artSvg } from "@/lib/art";

export const dynamic = "force-dynamic";

export default async function Home() {
  const locale = await getLocale(); const t = await dict(locale);
  const s = await stats(); const fg = await featuredGraduates(4); const fp = await featuredProjects(6);
  const items: [number, string][] = [[s.graduates, t["stats.graduates"]], [s.projects, t["stats.projects"]], [s.employed, t["stats.employed"]], [s.specs, t["stats.specs"]]];
  const words = ["3DS MAX", "CORONA", "V-RAY", "REVIT", "AUTOCAD", "UNREAL ENGINE", "SKETCHUP", "BLENDER", "PHOTOSHOP"];
  return (
    <>
      <section className="relative overflow-hidden border-b border-divider min-h-[calc(100dvh-72px)] flex items-end">
        <div className="absolute inset-0" aria-hidden="true">
          <img src="/api/art/saber-hero?w=2400&h=1400" alt="" className="w-full h-full object-cover opacity-90" fetchPriority="high" />
          <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/60 to-bg/20" />
          <div className="absolute inset-0 bg-gradient-to-r from-bg/90 via-bg/20 to-transparent rtl:bg-gradient-to-l" />
        </div>
        <div className="wrap relative pb-16 md:pb-24 pt-32 w-full">
          <Reveal y={16}><p className="eyebrow mb-6">{t["hero.eyebrow"]}</p></Reveal>
          <Reveal delay={0.08}><h1 className="display text-[clamp(3.6rem,13vw,11.5rem)]">{t["hero.title"]}</h1></Reveal>
          <Reveal delay={0.18}><p className="display tone-orange text-[clamp(1.8rem,6.2vw,5.6rem)] mt-2">{t["hero.sub"]}</p></Reveal>
          <Reveal delay={0.3}><p className="text-ink2 max-w-xl mt-8 text-lg leading-relaxed">{t["hero.desc"]}</p></Reveal>
          <Reveal delay={0.4}>
            <div className="flex flex-wrap gap-4 mt-10">
              <Link href="/graduates" className="btn btn-red">{t["hero.cta1"]} <ArrowRight size={16} className="rtl:rotate-180" /></Link>
              <Link href="/projects" className="btn btn-line">{t["hero.cta2"]}</Link>
            </div>
          </Reveal>
          <ArrowDown className="absolute bottom-8 end-8 text-orange hidden md:block animate-bounce" aria-label={t["hero.scroll"]} />
        </div>
      </section>

      <div className="border-b border-divider overflow-hidden py-5 bg-surface" aria-hidden="true">
        <div className="wrap flex flex-wrap justify-center gap-x-10 gap-y-2">{words.map((w) => <span key={w} className="display text-3xl tone-orange whitespace-nowrap" dir="ltr">{w}</span>)}</div>
      </div>

      <section className="section" aria-label="Statistics">
        <div className="wrap grid grid-cols-2 lg:grid-cols-4 gap-px bg-divider border border-divider">
          {items.map(([n, label], i) => (
            <Reveal key={label} delay={i * 0.08} className="bg-card p-8 md:p-12">
              <p className="display text-7xl md:text-8xl text-ink"><Counter to={n} /></p>
              <p className="eyebrow mt-4">{label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="pb-24">
        <div className="wrap">
          <SectionHead eyebrow="01" title={t["feat.graduates"]} sub={t["feat.gsub"]} action={<Link href="/graduates" className="btn btn-line">{t["view.all"]} <ArrowRight size={16} className="rtl:rotate-180" /></Link>} />
          {fg.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{fg.map((g, i) => <Reveal key={g.id} delay={i * 0.07}><GraduateCard g={g} t={t} locale={locale} /></Reveal>)}</div>
          ) : <EmptyState title={t["empty.title"]} desc={t["empty.grads"]} />}
        </div>
      </section>

      <section className="pb-24 pt-4 border-t border-divider">
        <div className="wrap pt-20">
          <SectionHead eyebrow="02" title={t["feat.projects"]} sub={t["feat.psub"]} action={<Link href="/projects" className="btn btn-line">{t["view.all"]} <ArrowRight size={16} className="rtl:rotate-180" /></Link>} />
          {fp.length ? (
            <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{fp.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 0.08}><ProjectCard p={p} t={t} /></Reveal>)}</div>
          ) : <EmptyState title={t["empty.title"]} desc={t["empty.projects"]} />}
        </div>
      </section>
    </>
  );
}
