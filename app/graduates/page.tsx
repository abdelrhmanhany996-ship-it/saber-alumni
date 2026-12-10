import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, dict } from "@/lib/i18n";
import { listGraduates, filterOptions } from "@/lib/queries";
import { GraduateCard } from "@/components/Cards";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState, Pagination } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Alumni Directory", description: "Browse verified graduates of SABER GROUP Academy by specialization, software, experience and availability." };
export const dynamic = "force-dynamic";
type SP = Record<string, string | undefined>;

export default async function Graduates({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const locale = await getLocale(); const t = await dict(locale);
  const r = await listGraduates({ ...sp, page: Number(sp.page) || 1 });
  const o = await filterOptions();
  const qs = (p: number) => { const n = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]); n.set("page", String(p)); return `/graduates?${n}`; };
  return (
    <div className="wrap section">
      <header className="mb-12">
        <p className="eyebrow mb-4">{t["nav.graduates"]}</p>
        <h1 className="display text-6xl md:text-8xl">{t["dir.title"]}</h1>
        <p className="text-ink2 mt-4 max-w-xl">{t["dir.sub"]}</p>
      </header>
      <Suspense>
        <FilterBar total={r.total} searchPlaceholder={t["f.search"]} fields={[
          { name: "course", label: t["f.course"], type: "select", options: o.courses.map((c) => ({ value: String(c.id), label: locale === "ar" ? c.name_ar || c.name_en : c.name_en })) },
          { name: "spec", label: t["f.spec"], type: "select", options: o.specs.map((s) => ({ value: s, label: s })) },
          { name: "year", label: t["f.year"], type: "select", options: o.years.map((y) => ({ value: y, label: y })) },
          { name: "exp", label: t["f.exp"], type: "select", options: [["junior", t["exp.junior"]], ["mid", t["exp.mid"]], ["senior", t["exp.senior"]]].map(([value, label]) => ({ value, label })) },
          { name: "skill", label: t["f.skill"], type: "select", options: o.skills.map((s) => ({ value: s, label: s })) },
          { name: "status", label: t["f.status"], type: "select", options: (["employed", "freelance", "seeking", "studying"] as const).map((s) => ({ value: s, label: t[`st.${s}`] })) },
          { name: "avail", label: t["f.avail"], type: "check" },
          { name: "sort", label: t["f.sort"], type: "select", options: [["name", "A–Z"], ["exp", t["f.exp"]], ["recent", t["f.year"]]].map(([value, label]) => ({ value, label })) },
        ]} />
      </Suspense>
      {r.rows.length ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {r.rows.map((g, i) => <Reveal key={g.id} delay={(i % 4) * 0.05} y={18}><GraduateCard g={g} t={t} locale={locale} /></Reveal>)}
        </div>
      ) : <EmptyState title={t["empty.title"]} desc={`${t["empty.grads"]} ${t["empty.try"]}`} />}
      <Pagination page={r.page} pages={r.pages} href={qs} t={{ prev: t.prev, next: t.next }} />
    </div>
  );
}
