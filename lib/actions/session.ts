"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { login, logout } from "../auth";

export async function setLocale(l: string) {
  (await cookies()).set("lang", l === "ar" ? "ar" : "en", { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
}
export async function signOut() { await logout(); redirect("/"); }

const schema = z.object({ email: z.string().email().max(200), password: z.string().min(1).max(200) });
export async function signIn(_: { error?: string } | undefined, fd: FormData): Promise<{ error?: string }> {
  const p = schema.safeParse({ email: fd.get("email"), password: fd.get("password") });
  if (!p.success) return { error: "invalid" };
  const r = await login(p.data.email, p.data.password);
  if (!r.ok) return { error: r.reason };
  const next = String(fd.get("next") ?? "");
  redirect(r.user.role === "graduate" ? "/dashboard" : next.startsWith("/admin") ? next : "/admin");
}
