import { all } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ActionForm, ActionButton } from "@/components/ActionForm";
import { createStaff, setUserRole, toggleUserActive, resetUserPassword } from "@/lib/actions/admin";
export const metadata = { title: "Users & permissions" };
export default async function Users() {
  const me = await requireAdmin();
  const rows = await all<any>("SELECT u.*, g.full_name gname FROM users u LEFT JOIN graduates g ON g.id=u.graduate_id ORDER BY (u.role='graduate'), u.role, u.id LIMIT 300");
  return (
    <div className="space-y-8">
      <h1 className="display text-5xl md:text-7xl">Users & permissions</h1>
      <div className="grid md:grid-cols-3 gap-4 text-sm">
        {[["Admin", "Full access incl. users, permissions, batch deletion."], ["Supervisor", "Review & approve submissions (approve, edit with comment, reject), manage graduates, projects, courses, content, import/export."], ["Graduate", "Edit own profile and projects only."]].map(([r, d]) => <div key={r} className="card p-4"><b className="text-orange">{r}</b><p className="text-ink2 mt-1">{d}</p></div>)}
      </div>
      <ActionForm action={createStaff} submit="Create user" resetOnOk className="card p-6 grid sm:grid-cols-4 gap-4 items-end">
        <div><label className="label" htmlFor="u-n">Name</label><input id="u-n" name="name" required className="field" /></div>
        <div><label className="label" htmlFor="u-e">Email</label><input id="u-e" name="email" type="email" required className="field" /></div>
        <div><label className="label" htmlFor="u-r">Role</label><select id="u-r" name="role" className="field"><option value="supervisor">Supervisor</option><option value="admin">Admin</option></select></div>
      </ActionForm>
      <div className="card overflow-x-auto"><table className="tbl"><thead><tr><th>User</th><th>Role</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        {rows.map((u) => <tr key={u.id}><td><b>{u.name}</b><p className="text-xs text-muted">{u.email}</p></td>
          <td>{u.role === "graduate" ? <span className="chip">graduate</span> : <span className="chip chip-on">{u.role}</span>}</td>
          <td><span className={`chip ${u.active ? "badge-ok" : "badge-err"}`}>{u.active ? "active" : "deactivated"}</span></td>
          <td><div className="flex gap-2 flex-wrap">
            {u.role !== "graduate" && u.id !== me.id && <ActionButton action={setUserRole} args={[u.id, u.role === "admin" ? "supervisor" : "admin"]} confirm="Change this user's role?">Make {u.role === "admin" ? "supervisor" : "admin"}</ActionButton>}
            {u.id !== me.id && <ActionButton action={toggleUserActive} args={[u.id]} confirm={u.active ? "Deactivate this account?" : undefined}>{u.active ? "Deactivate" : "Activate"}</ActionButton>}
            <ActionButton action={resetUserPassword} args={[u.id]} confirm="Reset password and show a temporary one?">Reset password</ActionButton></div></td></tr>)}
      </tbody></table></div>
    </div>
  );
}
