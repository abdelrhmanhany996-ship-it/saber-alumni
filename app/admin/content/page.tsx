import { en as _unused } from "@/lib/content-defaults";
import { bi } from "@/lib/bi";
import { ActionForm } from "@/components/ActionForm";
import { saveContent } from "@/lib/actions/admin";
import { all } from "@/lib/db";
export const metadata = { title: "Website content" };
const LABELS: Record<string, [string, string]> = { "hero.desc": ["Homepage hero description", "وصف الواجهة في الصفحة الرئيسية"], "about.lead": ["About — lead line", "عن البوابة — السطر الافتتاحي"], "about.p1": ["About — paragraph 1", "عن البوابة — الفقرة الأولى"], "about.p2": ["About — paragraph 2", "عن البوابة — الفقرة الثانية"] };
export default async function Content() {
  const b = await bi();
  const rows = await all<{ key: string; value: string }>("SELECT key,value FROM settings WHERE key LIKE 'content:%'");
  const val = (k: string, l: string) => rows.find((r) => r.key === `content:${k}:${l}`)?.value ?? "";
  return (
    <div className="space-y-8 max-w-4xl"><h1 className="display text-5xl md:text-7xl">{b("Website content", "محتوى الموقع")}</h1>
      <p className="text-sm text-muted">{b("Leave a field empty to use the default text. Changes are live immediately.", "اترك الحقل فارغاً لاستخدام النص الافتراضي. تظهر التغييرات على الموقع فوراً.")}</p>
      <ActionForm action={saveContent} submit={b("Publish content", "نشر المحتوى")}>
        {Object.entries(LABELS).map(([k, label]) => <fieldset key={k} className="card p-5 space-y-3"><legend className="eyebrow px-2">{b(label[0], label[1])}</legend>
          <div><label className="label" htmlFor={`${k}-en`}>English <span className="normal-case tracking-normal text-muted">· {b("default", "الافتراضي")}: <span dir="ltr">{_unused[k]?.slice(0, 60)}…</span></span></label><textarea id={`${k}-en`} name={`${k}__en`} defaultValue={val(k, "en")} rows={2} className="field" /></div>
          <div><label className="label" htmlFor={`${k}-ar`}>العربية</label><textarea id={`${k}-ar`} name={`${k}__ar`} defaultValue={val(k, "ar")} rows={2} dir="rtl" className="field" /></div></fieldset>)}
      </ActionForm>
    </div>
  );
}
