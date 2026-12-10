import { en as _unused } from "@/lib/content-defaults";
import { ActionForm } from "@/components/ActionForm";
import { saveContent } from "@/lib/actions/admin";
import { all } from "@/lib/db";
export const metadata = { title: "Website content" };
const LABELS: Record<string, string> = { "hero.desc": "Homepage hero description", "about.lead": "About — lead line", "about.p1": "About — paragraph 1", "about.p2": "About — paragraph 2" };
export default async function Content() {
  const rows = await all<{ key: string; value: string }>("SELECT key,value FROM settings WHERE key LIKE 'content:%'");
  const val = (k: string, l: string) => rows.find((r) => r.key === `content:${k}:${l}`)?.value ?? "";
  return (
    <div className="space-y-8 max-w-4xl"><h1 className="display text-5xl md:text-7xl">Website content</h1>
      <p className="text-sm text-muted">Leave a field empty to use the default text. Changes are live immediately.</p>
      <ActionForm action={saveContent} submit="Publish content">
        {Object.entries(LABELS).map(([k, label]) => <fieldset key={k} className="card p-5 space-y-3"><legend className="eyebrow px-2">{label}</legend>
          <div><label className="label" htmlFor={`${k}-en`}>English <span className="normal-case tracking-normal text-muted">· default: {_unused[k]?.slice(0, 60)}…</span></label><textarea id={`${k}-en`} name={`${k}__en`} defaultValue={val(k, "en")} rows={2} className="field" /></div>
          <div><label className="label" htmlFor={`${k}-ar`}>العربية</label><textarea id={`${k}-ar`} name={`${k}__ar`} defaultValue={val(k, "ar")} rows={2} dir="rtl" className="field" /></div></fieldset>)}
      </ActionForm>
    </div>
  );
}
