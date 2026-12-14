import { all } from "@/lib/db";
import { bi, st } from "@/lib/bi";
import { requireAdmin } from "@/lib/auth";
import { ActionForm, ActionButton } from "@/components/ActionForm";
import { createStaff, setUserRole, toggleUserActive, resetUserPassword } from "@/lib/actions/admin";
export const metadata = { title: "Users & permissions" };
export default async function Users() {
  const me = await requireAdmin(); const b = await bi();
  const rows = await all<any>("SELECT u.*, g.full_name gname FROM users u LEFT JOIN graduates g ON g.id=u.graduate_id ORDER BY (u.role='graduate'), u.role, u.id LIMIT 300");
  return (
    <div className="space-y-8">
      <h1 className="display text-5xl md:text-7xl">{b("Users & permissions", "المستخدمون والصلاحيات")}</h1>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        {[[b("Admin", "مدير"), b("Full access incl. users, permissions, batch deletion.", "صلاحيات كاملة، تشمل المستخدمين والصلاحيات وحذف الدفعات.")], [b("Supervisor", "مشرف"), b("Review & approve submissions (approve, edit with comment, reject), manage graduates, projects, courses, content, import/export.", "مراجعة واعتماد ما يرسله الخريجون (اعتماد، أو تعديل مع تعليق، أو رفض)، وإدارة الخريجين والمشاريع والدورات والمحتوى والاستيراد والتصدير.")], [b("Graduate", "خريج"), b("Edit own profile and projects only.", "تعديل ملفه ومشاريعه فقط.")]].map(([r, d]) => <div key={r} className="card p-4"><b className="text-orange">{r}</b><p className="text-ink2 mt-1">{d}</p></div>)}
      </div>
      <ActionForm action={createStaff} submit={b("Create user", "إنشاء مستخدم")} resetOnOk className="card p-6 grid sm:grid-cols-4 gap-4 items-end">
        <div><label className="label" htmlFor="u-n">{b("Name", "الاسم")}</label><input id="u-n" name="name" required className="field" /></div>
        <div><label className="label" htmlFor="u-e">{b("Email", "البريد الإلكتروني")}</label><input id="u-e" name="email" type="email" required className="field" /></div>
        <div><label className="label" htmlFor="u-r">{b("Role", "الدور")}</label><select id="u-r" name="role" className="field"><option value="supervisor">{b("Supervisor", "مشرف")}</option><option value="admin">{b("Admin", "مدير")}</option></select></div>
      </ActionForm>
      <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>{b("User", "المستخدم")}</th><th>{b("Role", "الدور")}</th><th>{b("Status", "الحالة")}</th><th>{b("Actions", "الإجراءات")}</th></tr></thead><tbody>
        {rows.map((u) => <tr key={u.id}><td><b>{u.name}</b><p className="text-xs text-muted">{u.email}</p></td>
          <td>{u.role === "graduate" ? <span className="chip">{st(b, "graduate")}</span> : <span className="chip chip-on">{st(b, u.role)}</span>}</td>
          <td><span className={`chip ${u.active ? "badge-ok" : "badge-err"}`}>{u.active ? b("active", "نشط") : b("deactivated", "معطّل")}</span></td>
          <td><div className="flex gap-2 flex-wrap">
            {u.role !== "graduate" && u.id !== me.id && <ActionButton action={setUserRole} args={[u.id, u.role === "admin" ? "supervisor" : "admin"]} confirm={b("Change this user's role?", "تغيير دور هذا المستخدم؟")}>{u.role === "admin" ? b("Make supervisor", "تحويل إلى مشرف") : b("Make admin", "تحويل إلى مدير")}</ActionButton>}
            {u.id !== me.id && <ActionButton action={toggleUserActive} args={[u.id]} confirm={u.active ? b("Deactivate this account?", "تعطيل هذا الحساب؟") : undefined}>{u.active ? b("Deactivate", "تعطيل") : b("Activate", "تفعيل")}</ActionButton>}
            <ActionButton action={resetUserPassword} args={[u.id]} confirm={b("Reset password and show a temporary one?", "إعادة تعيين كلمة المرور وعرض كلمة مؤقتة؟")}>{b("Reset password", "إعادة تعيين كلمة المرور")}</ActionButton></div></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
