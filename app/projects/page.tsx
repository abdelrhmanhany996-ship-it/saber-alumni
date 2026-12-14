import type { Metadata } from "next";
import { Suspense } from "react";
import { getLocale, dict } from "@/lib/i18n";
import { listProjects, projectOptions } from "@/lib/queries";
import { ProjectCard } from "@/components/Cards";
import { FilterBar } from "@/components/FilterBar";
import { EmptyState, Pagination } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Projects", description: "Course and professional projects by SABER GROUP Academy graduates." };
export const dynamic = "force-dynamic";

export default async function Projects({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const t = await dict(await getLocale());
  const r = await listProjects({ ...sp, page: Number(sp.page) || 1 });
  const o = await projectOptions();
  const qs = (p: number) => { const n = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]); n.set("page", String(p)); return `/projects?${n}`; };
  return (
    <div className="wrap section">
      <header className="mb-12"><p className="eyebrow mb-4">{t["nav.projects"]}</p><h1 className="display text-6xl md:text-8xl">{t["pr.title"]}</h1><p className="text-ink2 mt-4 max-w-xl">{t["pr.sub"]}</p></header>
      <Suspense>
        <FilterBar total={r.total} searchPlaceholder={t["pr.search"]} fields={[
          { name: "kind", label: t["pr.kind"], type: "select", options: [{ value: "course", label: t["pr.course"] }, { value: "professional", label: t["pr.pro"] }] },
          { name: "category", label: t["pr.category"], type: "select", options: o.categories.map((c) => ({ value: c, label: c })) },
          { name: "software", label: t["pd.software"], type: "select", options: o.software.map((c) => ({ value: c, label: c })) },
        ]} />
      </Suspense>
      {r.rows.length ? <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-3">{r.rows.map((p, i) => <Reveal key={p.id} delay={(i % 3) * 0.06} y={18}><ProjectCard p={p} t={t} /></Reveal>)}</div>
        : <EmptyState title={t["empty.title"]} desc={`${t["empty.projects"]} ${t["empty.try"]}`} />}
      <Pagination page={r.page} pages={r.pages} href={qs} t={{ prev: t.prev, next: t.next }} />
    </div>
  );
}
