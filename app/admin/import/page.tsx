import { Download } from "lucide-react";
import { ActionForm } from "@/components/ActionForm";
import { importGraduates } from "@/lib/actions/admin";
export const metadata = { title: "Import / Export" };
export default function ImportPage() {
  return (
    <div className="space-y-10 max-w-3xl"><h1 className="display text-5xl md:text-7xl">Import / Export</h1>
      <section className="card p-6 space-y-4"><h2 className="eyebrow">Export</h2>
        <p className="text-sm text-ink2">Download all graduate records (including private contact data — handle carefully).</p>
        <div className="flex gap-3 flex-wrap"><a className="btn btn-line" href="/api/export?type=graduates"><Download size={15} />Graduates CSV</a><a className="btn btn-line" href="/api/export?type=projects"><Download size={15} />Projects CSV</a></div></section>
      <ActionForm action={importGraduates} submit="Import graduates" className="card p-6 space-y-4"><h2 className="eyebrow">Import graduates (CSV)</h2>
        <p className="text-sm text-ink2">Required column: <code className="text-orange">full_name</code>. Optional: <code>email, phone, title, specialization, company, location, years_exp, employment_status, graduation_date (YYYY-MM-DD), course</code> (course name or slug). Rows with an existing email are skipped. Imported profiles are unverified.</p>
        <input type="file" name="file" accept=".csv,text/csv" required className="field text-sm" aria-label="CSV file" /></ActionForm>
    </div>
  );
}
