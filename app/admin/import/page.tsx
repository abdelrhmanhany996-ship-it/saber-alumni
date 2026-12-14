import { Download } from "lucide-react";
import { bi } from "@/lib/bi";
import { ActionForm } from "@/components/ActionForm";
import { importGraduates } from "@/lib/actions/admin";
export const metadata = { title: "Import / Export" };
export default async function ImportPage() {
  const b = await bi();
  return (
    <div className="space-y-10 max-w-3xl"><h1 className="display text-5xl md:text-7xl">{b("Import / Export", "استيراد / تصدير")}</h1>
      <section className="card p-6 space-y-4"><h2 className="eyebrow">{b("Export", "تصدير")}</h2>
        <p className="text-sm text-ink2">{b("Download all graduate records (including private contact data — handle carefully).", "تنزيل كل سجلات الخريجين (تشمل بيانات تواصل خاصة — تعامل معها بحذر).")}</p>
        <div className="flex gap-3 flex-wrap"><a className="btn btn-line" href="/api/export?type=graduates"><Download size={15} />{b("Graduates CSV", "ملف الخريجين CSV")}</a><a className="btn btn-line" href="/api/export?type=projects"><Download size={15} />{b("Projects CSV", "ملف المشاريع CSV")}</a></div></section>
      <ActionForm action={importGraduates} submit={b("Import graduates", "استيراد الخريجين")} className="card p-6 space-y-4"><h2 className="eyebrow">{b("Import graduates (CSV)", "استيراد الخريجين (CSV)")}</h2>
        <p className="text-sm text-ink2">{b("Required column:", "العمود الإلزامي:")} <code className="text-orange" dir="ltr">full_name</code>. {b("Optional:", "أعمدة اختيارية:")} <code dir="ltr">email, phone, title, specialization, company, location, years_exp, employment_status, graduation_date (YYYY-MM-DD), course</code> {b("(course name or slug). Rows with an existing email are skipped. Imported profiles are unverified.", "(اسم الدورة أو معرّفها). تُتجاهل الصفوف ذات البريد المسجّل مسبقاً، والملفات المستوردة تكون غير موثّقة.")}</p>
        <input type="file" name="file" accept=".csv,text/csv" required className="field text-sm" aria-label={b("CSV file", "ملف CSV")} /></ActionForm>
    </div>
  );
}
