"use server";
import { z } from "zod";
import { get, run } from "../db";

const schema = z.object({ graduate_id: z.coerce.number().int().positive(), name: z.string().trim().min(2).max(100), email: z.string().trim().email().max(200), body: z.string().trim().min(10).max(2000), website: z.string().max(0).optional() });
const recent = new Map<string, number[]>();
export async function sendMessage(_: unknown, fd: FormData): Promise<{ ok?: boolean; error?: string }> {
  const p = schema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "invalid" };
  const key = p.data.email.toLowerCase();
  const now = Date.now(); const hits = (recent.get(key) ?? []).filter((t) => now - t < 3600_000);
  if (hits.length >= 3) return { error: "rate" };
  recent.set(key, [...hits, now]);
  if (!await get("SELECT 1 FROM graduates WHERE id=? AND status='active'", p.data.graduate_id)) return { error: "invalid" };
  await run("INSERT INTO messages (graduate_id,from_name,from_email,body) VALUES (?,?,?,?)", p.data.graduate_id, p.data.name, p.data.email, p.data.body);
  return { ok: true };
}
