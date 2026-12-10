import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getLocale, dict } from "@/lib/i18n";
import { getProject, relatedProjects } from "@/lib/queries";
import { Gallery, BeforeAfter } from "@/components/Lightbox";
import { ProjectCard } from "@/components/Cards";
import { Reveal } from "@/components/Reveal";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProject((await params).slug); if (!p) return {};
  return { title: `${p.title} — ${p.g_name}`, description: p.description.slice(0, 160), openGraph: { title: p.title, description: p.description.slice(0, 160), images: p.cover ? [p.cover] : undefined } };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProject((await params).slug); if (!p) notFound();
  const locale = await getLocale(); const t = await dict(locale);
  const rel = await relatedProjects(p);
  const safe = p.links.filter((l) => /^https?:\/\//i.test(l.url));
  const date = p.completed_at ? new Date(p.completed_at).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-GB", { month: "long", year: "numeric" }) : "";
  const gallery = [p.cover, ...p.images].filter((x): x is string => !!x).filter((v, i, a) => a.indexOf(v) === i);
  return (
    <article>
      <div className="relative h-[60vh] md:h-[78vh] min-h-[380px] border-b border-divider overflow-hidden">
        <img src={p.cover ?? ""} alt={p.title} className="w-full h-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-0 pb-12 md:pb-16">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-ink2 hover:text-orange mb-6"><ArrowLeft size={16} className="rtl:rotate-180" />{t["nav.projects"]}</Link>
          <p className="eyebrow mb-3">{p.category} · {p.kind === "course" ? t["pr.course"] : t["pr.pro"]}</p>
          <h1 className="display text-6xl md:text-9xl">{p.title}</h1>
        </div>
      </div>
      <div className="wrap section grid lg:grid-cols-[320px_1fr] gap-12 lg:gap-20">
        <aside className="space-y-8 lg:sticky lg:top-24 self-start">
          <Link href={`/graduates/${p.g_slug}`} className="card card-h p-4 flex items-center gap-4 group">
            <img src={p.g_photo ?? `/api/avatar?name=${encodeURIComponent(p.g_name ?? "")}`} alt="" width={64} height={64} className="w-16 h-16 object-cover border border-line" />
            <div><p className="text-xs text-muted uppercase tracking-widest rtl:tracking-normal">{t["pd.by"]}</p><p className="font-bold group-hover:text-orange">{p.g_name}</p><p className="text-sm text-ink2">{p.g_title}</p></div>
          </Link>
          <dl className="space-y-5 text-sm">
            {date && <div><dt className="eyebrow mb-1">{t["pd.completed"]}</dt><dd className="text-ink2">{date}</dd></div>}
            {p.course_name && <div><dt className="eyebrow mb-1">{t["f.course"]}</dt><dd className="text-ink2">{p.course_name}</dd></div>}
            <div><dt className="eyebrow mb-1">{t["pd.category"]}</dt><dd><Link className="text-ink2 hover:text-orange" href={`/projects?category=${encodeURIComponent(p.category)}`}>{p.category}</Link></dd></div>
            <div><dt className="eyebrow mb-2">{t["pd.software"]}</dt><dd className="flex flex-wrap gap-2">{p.software.map((s) => <Link key={s} href={`/projects?software=${encodeURIComponent(s)}`} className="chip hover:border-orange hover:text-orange">{s}</Link>)}</dd></div>
            {safe.length > 0 && <div><dt className="eyebrow mb-2">{t["pd.links"]}</dt><dd className="space-y-2">{safe.map((l) => <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ink2 hover:text-orange"><ExternalLink size={14} />{l.label}</a>)}</dd></div>}
          </dl>
        </aside>
        <div>
          <Reveal><p className="text-xl md:text-2xl text-ink2 leading-relaxed mb-14 whitespace-pre-line">{p.description}</p></Reveal>
          {p.before_img && p.after_img && <Reveal><h2 className="display text-4xl mb-6">{t["pd.ba"]}</h2><div className="mb-16"><BeforeAfter before={p.before_img} after={p.after_img} labels={[t["pd.before"], t["pd.after"]]} /></div></Reveal>}
          <h2 className="display text-4xl mb-6">{t["pd.gallery"]}</h2>
          <Gallery images={gallery} alt={p.title} />
        </div>
      </div>
      {rel.length > 0 && (
        <section className="border-t border-divider section"><div className="wrap">
          <h2 className="display text-5xl md:text-6xl mb-10">{t["pd.related"]}</h2>
          <div className="grid gap-x-6 gap-y-12 md:grid-cols-3">{rel.map((r) => <ProjectCard key={r.id} p={r} t={t} />)}</div>
        </div></section>
      )}
    </article>
  );
}
