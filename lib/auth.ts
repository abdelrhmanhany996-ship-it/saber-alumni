import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { get, run, tx, audit, uniqueSlug } from "./db";
import { verifyTraining } from "./training";

export type Role = "admin" | "supervisor" | "graduate";
export type User = { id: number; email: string; name: string; role: Role; graduate_id: number | null };

const COOKIE = "saber_session";
const TTL = 60 * 60 * 24 * 7;
const sha = (s: string) => crypto.createHash("sha256").update(s).digest("hex");

export function hashPassword(pw: string): string {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw, salt, 64, { N: 16384, r: 8, p: 1 });
  return `scrypt$${salt.toString("hex")}$${h.toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string): boolean {
  const [alg, s, h] = stored.split("$");
  if (alg !== "scrypt" || !s || !h) return false;
  const calc = crypto.scryptSync(pw, Buffer.from(s, "hex"), 64, { N: 16384, r: 8, p: 1 });
  const exp = Buffer.from(h, "hex");
  return exp.length === calc.length && crypto.timingSafeEqual(calc, exp);
}
export function strongPassword(pw: string) { return pw.length >= 10 && /[a-z]/i.test(pw) && /\d/.test(pw); }

export async function login(email: string, password: string): Promise<{ ok: true; user: User } | { ok: false; reason: "invalid" | "locked" | "inactive" }> {
  const u = await get<any>("SELECT * FROM users WHERE lower(email)=lower(?)", email.trim());
  // constant-ish work even for unknown users
  if (!u) { verifyPassword(password, "scrypt$00$00"); return { ok: false, reason: "invalid" }; }
  if (u.locked_until > Date.now()) return { ok: false, reason: "locked" };
  if (!verifyPassword(password, u.password_hash)) {
    const n = u.failed_logins + 1;
    await run("UPDATE users SET failed_logins=?, locked_until=? WHERE id=?", n >= 5 ? 0 : n, n >= 5 ? Date.now() + 15 * 60_000 : 0, u.id);
    return { ok: false, reason: "invalid" };
  }
  if (!u.active) return { ok: false, reason: "inactive" };
  await run("UPDATE users SET failed_logins=0, locked_until=0 WHERE id=?", u.id);
  await startSession(u.id);
  return { ok: true, user: { id: u.id, email: u.email, name: u.name, role: u.role, graduate_id: u.graduate_id } };
}

async function startSession(userId: number) {
  const token = crypto.randomBytes(32).toString("base64url");
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)", sha(token), userId, Date.now() + TTL * 1000);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL });
  await audit(userId, "login");
}

/** Graduate sign-in with Training ID + password. First successful login provisions the graduate (hidden until a supervisor approves their first profile submission). */
export async function loginTraining(loginId: string, password: string): Promise<{ ok: true; user: User } | { ok: false; reason: "invalid" | "locked" | "inactive" | "not_eligible" | "training_off" | "error" }> {
  const key = sha(loginId.trim().toLowerCase());
  const a = await get<{ n: number; locked_until: number }>("SELECT n, locked_until FROM training_attempts WHERE key=?", key);
  if (a && a.locked_until > Date.now()) return { ok: false, reason: "locked" };
  const r = await verifyTraining(loginId.trim(), password);
  if (r.status === "off") return { ok: false, reason: "training_off" };
  if (r.status === "error") return { ok: false, reason: "error" };
  if (r.status === "locked") return { ok: false, reason: "locked" };
  if (r.status === "invalid") {
    const n = (a?.n ?? 0) + 1;
    await run("INSERT INTO training_attempts (key,n,locked_until) VALUES (?,?,?) ON CONFLICT (key) DO UPDATE SET n=excluded.n, locked_until=excluded.locked_until", key, n >= 5 ? 0 : n, n >= 5 ? Date.now() + 15 * 60_000 : 0);
    return { ok: false, reason: "invalid" };
  }
  if (r.status !== "ok") return { ok: false, reason: "not_eligible" };
  const s = r.student;
  await run("DELETE FROM training_attempts WHERE key=?", key);
  const u: any = await tx(async () => {
    let u = await get<any>("SELECT * FROM users WHERE training_id=?", s.sidn);
    if (!u && s.email) { // link an account the academy already created for this graduate
      u = await get<any>("SELECT * FROM users WHERE lower(email)=lower(?) AND role='graduate' AND training_id IS NULL", s.email);
      if (u) await run("UPDATE users SET training_id=? WHERE id=?", s.sidn, u.id);
    }
    if (!u) {
      let gid = s.email ? (await get<{ id: number }>("SELECT id FROM graduates WHERE lower(email)=lower(?) AND id NOT IN (SELECT graduate_id FROM users WHERE graduate_id IS NOT NULL)", s.email))?.id : undefined;
      if (!gid) gid = (await run("INSERT INTO graduates (slug,full_name,email,phone,status,graduation_date) VALUES (?,?,?,?,'pending',?)", await uniqueSlug("graduates", s.name), s.name, s.email ?? null, s.phone ?? null, s.completedAt ?? null)).id;
      const em = s.email && !(await get("SELECT 1 FROM users WHERE lower(email)=lower(?)", s.email)) ? s.email.toLowerCase() : `training-${s.sidn}@alumni.invalid`;
      const id = (await run("INSERT INTO users (email,password_hash,name,role,graduate_id,training_id) VALUES (?,?,?,'graduate',?,?)", em, hashPassword(crypto.randomBytes(24).toString("base64url")), s.name, gid, s.sidn)).id;
      u = await get<any>("SELECT * FROM users WHERE id=?", id);
    }
    return u;
  });
  if (!u.active) return { ok: false, reason: "inactive" };
  await startSession(u.id);
  return { ok: true, user: { id: u.id, email: u.email, name: u.name, role: u.role, graduate_id: u.graduate_id } };
}

export async function logout() {
  const c = await cookies();
  const t = c.get(COOKIE)?.value;
  if (t) await run("DELETE FROM sessions WHERE token_hash=?", sha(t));
  c.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  const row = await get<any>(
    `SELECT u.id,u.email,u.name,u.role,u.graduate_id,u.active,s.expires_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=?`, sha(t));
  if (!row || row.expires_at < Date.now() || !row.active) return null;
  return { id: row.id, email: row.email, name: row.name, role: row.role, graduate_id: row.graduate_id };
});

export async function requireUser(roles?: Role[]): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/login");
  if (roles && !roles.includes(u.role)) redirect(u.role === "graduate" ? "/dashboard" : "/login");
  return u;
}
/** Staff = admin or supervisor. Admin-only actions (users/permissions, deletions) pass ["admin"]. */
export const requireStaff = () => requireUser(["admin", "supervisor"]);
export const requireAdmin = () => requireUser(["admin"]);
export async function requireGraduate(): Promise<User & { graduate_id: number }> {
  const u = await requireUser(["graduate"]);
  if (!u.graduate_id) redirect("/login");
  return u as User & { graduate_id: number };
}
