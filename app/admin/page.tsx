import Link from "next/link";
import { bi, st } from "@/lib/bi";
import { all, get } from "@/lib/db";
import { stats } from "@/lib/queries";

const Bar = ({ label, n, max }: { label: string; n: number; max: number }) => (
  <div className="grid grid-cols-[150px_1fr_40px] items-center gap-3 text-sm"><span className="text-ink2 truncate">{label}</span><div className="h-2 bg-surface border border-line"><div className="h-full bg-orange" style={{ width: `${max ? (n / max) * 100 : 0}%` }} /></div><span className="text-end">{n}</span></div>
);
export default async function Overview() {
  const s = await stats(); const b = await bi();
  const n = async (q: string) => (await get<{ n: number }>(q))!.n;
  const pending = await n("SELECT COUNT(*) n FROM projects WHERE status='pending'");
  const unverified = await n("SELECT COUNT(*) n FROM graduates WHERE verified=0 AND status='active'");
  const toConvert = await n("SELECT COUNT(*) n FROM training_students WHERE status='completed' AND graduate_id IS NULL");
  const byStatus = await all<{ k: string; n: number }>("SELECT employment_status k, COUNT(*) n FROM graduates WHERE status='active' GROUP BY 1 ORDER BY n DESC");
  const byCourse = await all<{ k: string; n: number }>("SELECT c.name_en k, COUNT(*) n FROM graduates g JOIN courses c ON c.id=g.course_id WHERE g.status='active' GROUP BY 1 ORDER BY n DESC");
  const byYear = await all<{ k: string; n: number; e: number }>("SELECT substr(graduation_date,1,4) k, COUNT(*) n, SUM((employment_status IN ('employed','freelance'))::int) e FROM graduates WHERE status='active' AND graduation_date IS NOT NULL GROUP BY 1 ORDER BY 1");
  const rate = s.graduates ? Math.round((s.employed / s.graduates) * 100) : 0;
  const cards: [string, number, string, string?][] = [
    [b("Active graduates", "الخريجون النشطون"), s.graduates, "/admin/graduates"], [b("Employment rate", "نسبة التوظيف"), rate, "/admin/graduates", "%"], [b("Projects awaiting review", "مشاريع بانتظار المراجعة"), pending, "/admin/projects?status=pending"],
    [b("Unverified graduates", "خريجون غير موثّقين"), unverified, "/admin/graduates?f=unverified"], [b("Completed students to convert", "طلاب أنهوا الدورة بانتظار التحويل"), toConvert, "/admin/students"], [b("Featured graduates", "خريجون مميزون"), await n("SELECT COUNT(*) n FROM graduates WHERE featured=1 AND status='active'"), "/admin/graduates?f=featured"],
  ];
  return (
    <div className="space-y-12">
      <h1 className="display text-5xl md:text-7xl">{b("Overview", "نظرة عامة")}</h1>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-px bg-divider border border-divider">
        {cards.map(([l, v, h, suf]) => <Link key={l} href={h} className="bg-card hover:bg-hover p-7"><p className="display text-6xl">{v}{suf}</p><p className="eyebrow mt-3">{l}</p></Link>)}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card p-6 space-y-4"><h2 className="eyebrow">{b("Employment status", "الحالة الوظيفية")}</h2>{byStatus.map((r) => <Bar key={r.k} label={st(b, r.k)} n={r.n} max={s.graduates} />)}</section>
        <section className="card p-6 space-y-4"><h2 className="eyebrow">{b("Graduates by course", "الخريجون حسب الدورة")}</h2>{byCourse.map((r) => <Bar key={r.k} label={r.k} n={r.n} max={s.graduates} />)}</section>
        <section className="card p-6 lg:col-span-2"><h2 className="eyebrow mb-4">{b("Employment by graduation year", "التوظيف حسب سنة التخرج")}</h2>
          <table className="tbl"><thead><tr><th>{b("Year", "السنة")}</th><th>{b("Graduates", "الخريجون")}</th><th>{b("Employed / freelance", "موظف / عمل حر")}</th><th>{b("Rate", "النسبة")}</th></tr></thead><tbody>{byYear.map((r) => <tr key={r.k}><td>{r.k}</td><td>{r.n}</td><td>{r.e}</td><td>{Math.round((r.e / r.n) * 100)}%</td></tr>)}</tbody></table></section>
      </div>
    </div>
  );
}
