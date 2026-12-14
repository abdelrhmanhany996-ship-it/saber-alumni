import type { Metadata } from "next";
import { ShieldCheck, LayoutGrid, UserCog } from "lucide-react";
import { getLocale, dict } from "@/lib/i18n";
import { Reveal } from "@/components/Reveal";
export const metadata: Metadata = { title: "About", description: "About the SABER GROUP Academy Alumni Portal." };
export default async function About() {
  const t = await dict(await getLocale());
  const v = [[ShieldCheck, "about.v1", "about.v1d"], [LayoutGrid, "about.v2", "about.v2d"], [UserCog, "about.v3", "about.v3d"]] as const;
  return (
    <div className="wrap section">
      <p className="eyebrow mb-4">{t["nav.about"]}</p>
      <h1 className="display text-6xl md:text-9xl max-w-5xl">{t["about.title"]}</h1>
      <p className="display tone-orange text-3xl md:text-5xl mt-4 max-w-4xl">{t["about.lead"]}</p>
      <div className="grid md:grid-cols-2 gap-10 mt-16 prose-s text-lg"><Reveal><p>{t["about.p1"]}</p></Reveal><Reveal delay={0.1}><p>{t["about.p2"]}</p></Reveal></div>
      <div className="grid md:grid-cols-3 gap-px bg-divider border border-divider mt-16">
        {v.map(([I, a, b], i) => <Reveal key={a} delay={i * 0.1} className="bg-card p-10"><I className="text-orange mb-6" size={30} strokeWidth={1.25} /><h2 className="display text-4xl mb-3">{t[a]}</h2><p className="text-ink2">{t[b]}</p></Reveal>)}
      </div>
    </div>
  );
}
