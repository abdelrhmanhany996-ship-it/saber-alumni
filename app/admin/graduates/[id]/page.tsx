import Link from "next/link";
import { bi } from "@/lib/bi";
import { notFound } from "next/navigation";
import { all } from "@/lib/db";
import { getGraduateById } from "@/lib/queries";
import { AdminGraduateForm } from "@/components/AdminGraduateForm";
export const metadata = { title: "Edit graduate" };
export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const g = /^\d+$/.test((await params).id) ? await getGraduateById(Number((await params).id)) : undefined;
  if (!g) notFound(); const b = await bi();
  return <div className="space-y-8"><div className="flex flex-wrap justify-between items-end gap-4"><h1 className="display text-5xl md:text-7xl">{g.full_name}</h1><Link className="btn btn-line" href={`/graduates/${g.slug}`} target="_blank">{b("View public profile", "عرض الملف العام")}</Link></div>
    <AdminGraduateForm g={g} courses={await all("SELECT id,name_en FROM courses ORDER BY name_en")} batches={await all("SELECT b.id,b.name,c.name_en course_name FROM batches b JOIN courses c ON c.id=b.course_id ORDER BY c.name_en,b.graduation_date DESC")} /></div>;
}
