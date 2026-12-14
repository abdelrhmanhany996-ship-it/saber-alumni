import type { Metadata } from "next";
import { getLocale, dict } from "@/lib/i18n";
import { topStudents } from "@/lib/queries";
import { GraduateCard } from "@/components/Cards";
import { EmptyState } from "@/components/ui";
import { Reveal } from "@/components/Reveal";

export const metadata: Metadata = { title: "Top Students", description: "The highest-performing graduates of SABER GROUP Academy, selected by the academy." };
export const dynamic = "force-dynamic";

export default async function TopStudents() {
  const locale = await getLocale(); const t = await dict(locale);
  const rows = await topStudents();
  return (
    <div className="wrap section">
      <header className="mb-12">
        <p className="eyebrow mb-4">{t["nav.top"]}</p>
        <h1 className="display text-6xl md:text-8xl">{t["top.title"]}</h1>
        <p className="text-ink2 mt-4 max-w-xl">{t["top.sub"]}</p>
      </header>
      {rows.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {rows.map((g, i) => (
            <Reveal key={g.id} delay={Math.min(i, 8) * 0.04}>
              <div className="flex items-baseline gap-3 mb-3"><span className="display tone-orange text-5xl" dir="ltr">{String(g.top_rank).padStart(2, "0")}</span>
                {g.top_note && <span className="text-xs text-ink2 line-clamp-2">{g.top_note}</span>}</div>
              <GraduateCard g={g} t={t} locale={locale} />
            </Reveal>
          ))}
        </div>
      ) : <EmptyState title={t["top.empty"]} desc={t["top.emptyDesc"]} />}
    </div>
  );
}
