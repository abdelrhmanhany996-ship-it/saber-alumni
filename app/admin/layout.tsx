import Link from "next/link";
import { LayoutDashboard, Users, GraduationCap, FolderCheck, BookOpen, ShieldCheck, FileText, Upload, ClipboardCheck } from "lucide-react";
import { requireStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: { default: "Admin", template: "%s · Admin" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const u = await requireStaff();
  const items = [
    ["/admin", "Overview", LayoutDashboard], ["/admin/graduates", "Graduates", Users], ["/admin/students", "Training OS students", GraduationCap],
    ["/admin/reviews", "Profile & experience reviews", ClipboardCheck], ["/admin/projects", "Project review", FolderCheck], ["/admin/courses", "Courses & batches", BookOpen], ["/admin/import", "Import / Export", Upload], ["/admin/content", "Website content", FileText],
    ...(u.role === "admin" ? [["/admin/users", "Users & permissions", ShieldCheck]] : []),
  ] as [string, string, typeof Users][];
  return (
    <div className="wrap py-10 grid lg:grid-cols-[250px_1fr] gap-10">
      <aside className="lg:sticky lg:top-24 self-start">
        <p className="eyebrow mb-1">Administration</p>
        <p className="text-xs text-muted mb-5">{u.name} · {u.role}</p>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0" aria-label="Admin">
          {items.map(([href, label, I]) => <Link key={href} href={href} className="flex items-center gap-3 px-4 py-3 text-sm text-ink2 hover:text-orange hover:bg-hover border border-transparent hover:border-line whitespace-nowrap"><I size={16} className="text-orange" />{label}</Link>)}
        </nav>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
