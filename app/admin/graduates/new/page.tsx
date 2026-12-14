import { all } from "@/lib/db";
import { bi } from "@/lib/bi";
import { AdminGraduateForm } from "@/components/AdminGraduateForm";
export const metadata = { title: "Add graduate" };
export default async function New() {
  const b = await bi();
  return <div className="space-y-8"><h1 className="display text-5xl md:text-7xl">{b("Add graduate", "إضافة خريج")}</h1>
    <p className="text-sm text-muted max-w-2xl">{b("Tip: graduates who completed a Training OS course should be converted from the Training OS students page so their records, certificate and course projects are carried over without duplication.", "نصيحة: الخريجون الذين أنهوا دورة في نظام التدريب يُحوَّلون من صفحة طلاب نظام التدريب، حتى تُنقل سجلاتهم وشهاداتهم ومشاريع دوراتهم دون تكرار.")}</p>
    <AdminGraduateForm courses={await all("SELECT id,name_en FROM courses ORDER BY name_en")} batches={await all("SELECT b.id,b.name,c.name_en course_name FROM batches b JOIN courses c ON c.id=b.course_id ORDER BY c.name_en,b.graduation_date DESC")} /></div>;
}
