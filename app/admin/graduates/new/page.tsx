import { all } from "@/lib/db";
import { AdminGraduateForm } from "@/components/AdminGraduateForm";
export const metadata = { title: "Add graduate" };
export default async function New() {
  return <div className="space-y-8"><h1 className="display text-5xl md:text-7xl">Add graduate</h1>
    <p className="text-sm text-muted max-w-2xl">Tip: graduates who completed a Training OS course should be converted from the <b>Training OS students</b> page so their records, certificate and course projects are carried over without duplication.</p>
    <AdminGraduateForm courses={await all("SELECT id,name_en FROM courses ORDER BY name_en")} batches={await all("SELECT b.id,b.name,c.name_en course_name FROM batches b JOIN courses c ON c.id=b.course_id ORDER BY c.name_en,b.graduation_date DESC")} /></div>;
}
