import Link from "next/link";
import { all } from "@/lib/db";
import { ActionButton } from "@/components/ActionForm";
import { convertStudent } from "@/lib/actions/admin";
import { EmptyState } from "@/components/ui";
export const metadata = { title: "Training OS students" };
export default async function Students({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const f = (await searchParams).s ?? "ready";
  const where = f === "ready" ? "s.status='completed' AND s.graduate_id IS NULL" : f === "converted" ? "s.graduate_id IS NOT NULL" : f === "enrolled" ? "s.status='enrolled'" : "1=1";
  const rows = await all<any>(`SELECT s.*, c.name_en course, b.name batch, g.slug gslug, (SELECT COUNT(*) FROM training_student_projects p WHERE p.student_id=s.id) nproj FROM training_students s JOIN courses c ON c.id=s.course_id LEFT JOIN batches b ON b.id=s.batch_id LEFT JOIN graduates g ON g.id=s.graduate_id WHERE ${where} ORDER BY s.completed_at DESC NULLS LAST, s.id DESC LIMIT 200`);
  return (
    <div className="space-y-6">
      <h1 className="display text-5xl md:text-7xl">Training OS students</h1>
      <p className="text-sm text-muted max-w-3xl">Read-through of the Training Management System. Converting a completed student reuses their record (no duplicate), carries over the course, batch, certificate and course projects, verifies the profile and optionally provisions a graduate login. A student can be converted once.</p>
      <div className="flex gap-2 flex-wrap">{[["ready", "Ready to convert"], ["converted", "Converted"], ["enrolled", "Still enrolled"], ["all", "All"]].map(([k, l]) => <Link key={k} href={`/admin/students?s=${k}`} className={`btn btn-sm ${f === k ? "btn-red" : "btn-line"}`}>{l}</Link>)}</div>
      {rows.length ? <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>Student</th><th>Course / batch</th><th>Status</th><th>Course projects</th><th>Certificate</th><th></th></tr></thead><tbody>
        {rows.map((s) => <tr key={s.id}>
          <td><p className="font-semibold">{s.full_name}</p><p className="text-xs text-muted">{s.email} · {s.external_ref}</p></td>
          <td className="text-ink2">{s.course}<p className="text-xs text-muted">{s.batch ?? "—"}</p></td>
          <td><span className={`chip ${s.status === "completed" ? "badge-ok" : ""}`}>{s.status}</span></td>
          <td>{s.nproj}</td><td className="font-mono text-xs">{s.certificate_code ?? "—"}</td>
          <td>{s.graduate_id ? <Link href={`/graduates/${s.gslug}`} className="text-orange text-sm">View profile →</Link> : s.status === "completed" ? (
            <div className="flex gap-2"><ActionButton action={convertStudent} args={[s.id, true]} confirm={`Convert ${s.full_name} to a graduate and create a login?`} className="btn btn-red btn-sm">Convert + login</ActionButton>
              <ActionButton action={convertStudent} args={[s.id, false]} className="btn btn-line btn-sm">Convert</ActionButton></div>) : <span className="text-xs text-muted">Not completed</span>}</td>
        </tr>)}</tbody></table></div> : <EmptyState title="No students" desc="Nothing matches this view." />}
    </div>
  );
}
