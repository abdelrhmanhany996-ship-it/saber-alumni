import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { get, run, audit } from "./db";

export type Role = "admin" | "editor" | "graduate";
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
  const token = crypto.randomBytes(32).toString("base64url");
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?,?,?)", sha(token), u.id, Date.now() + TTL * 1000);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL });
  await audit(u.id, "login");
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
/** Staff = admin or editor. Admin-only actions (users/permissions, deletions) pass ["admin"]. */
export const requireStaff = () => requireUser(["admin", "editor"]);
export const requireAdmin = () => requireUser(["admin"]);
export async function requireGraduate(): Promise<User & { graduate_id: number }> {
  const u = await requireUser(["graduate"]);
  if (!u.graduate_id) redirect("/login");
  return u as User & { graduate_id: number };
}
