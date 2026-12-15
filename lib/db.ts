import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import path from "node:path";
import { Pool, types, type PoolClient } from "pg";

/**
 * Database layer. PostgreSQL everywhere:
 *  - DATABASE_URL set  → node-postgres pool (Neon, Supabase, RDS, local…)
 *  - otherwise         → embedded PGlite (real Postgres in WASM): ./data/pg locally, in-memory on serverless (demo only)
 * API is async: all/get/run/tx. SQL uses `?` placeholders (rewritten to $n).
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL DEFAULT '',
  specialization TEXT NOT NULL, instructor TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS batches (
  id SERIAL PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL, graduation_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_batches_course ON batches(course_id);

-- Training OS adapter tables: mirror of the Training Management System (replace with views / FDW over the real DB).
CREATE TABLE IF NOT EXISTS training_students (
  id SERIAL PRIMARY KEY, external_ref TEXT UNIQUE, full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT,
  course_id INTEGER NOT NULL REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id),
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','completed','dropped')),
  completed_at TEXT, certificate_code TEXT, graduate_id INTEGER UNIQUE,
  is_sample INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS training_student_projects (
  id SERIAL PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES training_students(id) ON DELETE CASCADE,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', software TEXT NOT NULL DEFAULT '[]',
  cover TEXT, images TEXT NOT NULL DEFAULT '[]', completed_at TEXT
);

CREATE TABLE IF NOT EXISTS graduates (
  id SERIAL PRIMARY KEY, slug TEXT NOT NULL UNIQUE,
  student_id INTEGER UNIQUE REFERENCES training_students(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', specialization TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', years_exp INTEGER NOT NULL DEFAULT 0,
  employment_status TEXT NOT NULL DEFAULT 'seeking' CHECK (employment_status IN ('employed','freelance','seeking','studying')),
  available INTEGER NOT NULL DEFAULT 0, verified INTEGER NOT NULL DEFAULT 0, featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived','pending')),
  top_rank INTEGER, top_note TEXT NOT NULL DEFAULT '', review_note TEXT NOT NULL DEFAULT '', review_at TEXT,
  bio TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', achievements TEXT NOT NULL DEFAULT '', interests TEXT NOT NULL DEFAULT '',
  photo TEXT, cover TEXT, cv TEXT, linkedin TEXT, behance TEXT, website TEXT,
  email TEXT, phone TEXT, show_email INTEGER NOT NULL DEFAULT 0, show_phone INTEGER NOT NULL DEFAULT 0,
  course_id INTEGER REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id), graduation_date TEXT,
  is_sample INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
CREATE INDEX IF NOT EXISTS idx_grad_status ON graduates(status, featured);
CREATE INDEX IF NOT EXISTS idx_grad_course ON graduates(course_id);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY, email TEXT NOT NULL, password_hash TEXT NOT NULL,
  name TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin','supervisor','graduate')),
  active INTEGER NOT NULL DEFAULT 1, graduate_id INTEGER REFERENCES graduates(id) ON DELETE SET NULL,
  failed_logins INTEGER NOT NULL DEFAULT 0, locked_until BIGINT NOT NULL DEFAULT 0, training_id TEXT,
  created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email ON users (lower(email));
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_training ON users (training_id) WHERE training_id IS NOT NULL;
CREATE TABLE IF NOT EXISTS training_attempts (key TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, locked_until BIGINT NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  company TEXT NOT NULL, position TEXT NOT NULL, start_date TEXT NOT NULL, end_date TEXT, is_current INTEGER NOT NULL DEFAULT 0,
  responsibilities TEXT NOT NULL DEFAULT '', achievements TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'approved' CHECK (status IN ('pending','approved'))
);
CREATE INDEX IF NOT EXISTS idx_exp_grad ON experiences(graduate_id);
CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  name TEXT NOT NULL, level INTEGER NOT NULL DEFAULT 3 CHECK (level BETWEEN 1 AND 5)
);
CREATE UNIQUE INDEX IF NOT EXISTS uq_skill ON skills (graduate_id, lower(name));
CREATE INDEX IF NOT EXISTS idx_skill_name ON skills (lower(name));
CREATE TABLE IF NOT EXISTS graduate_courses (
  id SERIAL PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id),
  graduation_date TEXT, instructor TEXT, certificate_code TEXT, certificate_file TEXT, achievements TEXT NOT NULL DEFAULT '',
  UNIQUE (graduate_id, course_id)
);
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY, slug TEXT NOT NULL UNIQUE, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('course','professional')), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '', course_id INTEGER REFERENCES courses(id), software TEXT NOT NULL DEFAULT '[]',
  completed_at TEXT, cover TEXT, images TEXT NOT NULL DEFAULT '[]', before_img TEXT, after_img TEXT, links TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')), reject_reason TEXT, review_note TEXT NOT NULL DEFAULT '', reviewed_by INTEGER, reviewed_at TEXT, staff_edited INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0, training_project_id INTEGER UNIQUE REFERENCES training_student_projects(id) ON DELETE SET NULL,
  is_sample INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
CREATE INDEX IF NOT EXISTS idx_proj_grad ON projects(graduate_id, status);
CREATE INDEX IF NOT EXISTS idx_proj_status ON projects(status, featured);
CREATE TABLE IF NOT EXISTS profile_drafts (
  graduate_id INTEGER PRIMARY KEY REFERENCES graduates(id) ON DELETE CASCADE,
  data TEXT NOT NULL, photo TEXT, cover TEXT, cv TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','rejected')), note TEXT NOT NULL DEFAULT '',
  submitted_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  from_name TEXT NOT NULL, from_email TEXT NOT NULL, body TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audit_log (
  id SERIAL PRIMARY KEY, user_id INTEGER, action TEXT NOT NULL, detail TEXT,
  at TEXT NOT NULL DEFAULT to_char(now() at time zone 'utc','YYYY-MM-DD HH24:MI:SS')
);
`;

interface Conn { query(sql: string, params: unknown[]): Promise<{ rows: any[]; rowCount: number }>; }
type Backend = { q: Conn; tx<T>(fn: () => Promise<T>): Promise<T>; kind: "pg" | "pglite"; persist?: () => Promise<void>; sync?: () => Promise<void> };
declare global { var __dbp: Promise<Backend> | undefined; }
const als = new AsyncLocalStorage<Conn>();

async function open(): Promise<Backend> {
  types.setTypeParser(20, (v) => parseInt(v, 10)); // int8 → number (COUNT, SUM, BIGINT)
  let backend: Backend;
  if (process.env.DATABASE_URL) {
    const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: process.env.VERCEL ? 3 : 10, ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? undefined : { rejectUnauthorized: false } });
    backend = {
      kind: "pg", q: { query: (s, p) => pool.query(s, p as any[]) as any },
      async tx(fn) {
        const c: PoolClient = await pool.connect();
        try { await c.query("BEGIN"); const r = await als.run({ query: (s, p) => c.query(s, p as any[]) as any }, fn); await c.query("COMMIT"); return r; }
        catch (e) { await c.query("ROLLBACK").catch(() => {}); throw e; } finally { c.release(); }
      },
    };
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = process.env.PGLITE_DIR ?? (process.env.VERCEL ? undefined : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "pg"));
    // DEMO-ONLY persistence on serverless: snapshot the embedded DB to Vercel Blob (PGLITE_BLOB_SNAPSHOT=1). Use DATABASE_URL for real data.
    const snap = !dir && process.env.PGLITE_BLOB_SNAPSHOT === "1" && !!process.env.BLOB_READ_WRITE_TOKEN;
    // Each write is a new, uniquely named blob (CDN can never serve a stale copy); the newest one is found via the list API.
    const PREFIX = "db/snap/", MARK = "db/snap-marker.txt"; // marker is rewritten on every save: cheap head() change check
    const latest = async () => { const { list } = await import("@vercel/blob"); const { blobs } = await list({ prefix: PREFIX, limit: 100 });
      return blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0]; };
    const parsers = { 20: (v: string) => parseInt(v, 10) };
    let loadedAt = 0; // marker uploadedAt matching the data this instance holds (or last wrote)
    const markAt = async () => { const { head } = await import("@vercel/blob"); return (await head(MARK).catch(() => null))?.uploadedAt.getTime() ?? 0; };
    const fetchSnap = async (): Promise<{ data: Blob; at: number } | undefined> => {
      const h = await latest(); if (!h) return undefined;
      const r = await fetch(h.url, { cache: "no-store" });
      return r.ok ? { data: new Blob([await r.arrayBuffer()], { type: "application/x-gzip" }), at: h.uploadedAt.getTime() } : undefined; // type tells PGlite to gunzip
    };
    let first: { data: Blob; at: number } | undefined;
    let firstMark = 0;
    if (snap) { try { firstMark = await markAt(); first = await fetchSnap(); } catch { /* no snapshot yet */ } }
    // Only trust a snapshot that actually contains the app's data.
    const valid = async (db: InstanceType<typeof PGlite>) => { try { return !!(await db.query("SELECT 1 FROM users LIMIT 1")).rows.length; } catch { return false; } };
    let pg = first ? new PGlite("memory://", { parsers, loadDataDir: first.data }) : new PGlite(dir, { parsers });
    await pg.waitReady;
    if (first && !(await valid(pg))) { await pg.close().catch(() => {}); pg = new PGlite(dir, { parsers }); await pg.waitReady; first = undefined; }
    loadedAt = first ? firstMark : 0;
    let version = 0, saved = 0, chain: Promise<void> = Promise.resolve();
    const persist = snap ? () => { version++; chain = chain.then(async () => {
      if (saved >= version) return; const v = version;
      const { put, del } = await import("@vercel/blob"); const f = await pg.dumpDataDir("gzip");
      const r = await put(`${PREFIX}${Date.now()}.tgz`, f, { access: "public", addRandomSuffix: true, contentType: "application/gzip" });
      saved = v;
      await put(MARK, r.url, { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "text/plain" });
      loadedAt = await markAt();
      const { list } = await import("@vercel/blob"); const { blobs } = await list({ prefix: PREFIX, limit: 100 });
      const old = blobs.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime()).slice(5).map((x) => x.url);
      if (old.length) await del(old).catch(() => {});
    }).catch((e) => console.error("snapshot failed", e?.message)); return chain; } : undefined;
    let lock: Promise<unknown> = Promise.resolve();
    // Other serverless instances may have written a newer snapshot: reload it (throttled) so sessions and edits are shared.
    let checkedAt = 0, syncing: Promise<void> | null = null;
    const sync = snap ? () => {
      if (Date.now() - checkedAt < 400) return syncing ?? Promise.resolve();
      checkedAt = Date.now();
      return (syncing ??= (async () => {
        try {
          const m = await markAt();
          if (!m || m <= loadedAt || saved < version) return;
          const run = lock.then(async () => {
            const s = await fetchSnap(); if (!s) return;
            const next = new PGlite("memory://", { parsers, loadDataDir: s.data }); await next.waitReady;
            if (!(await valid(next))) { await next.close().catch(() => {}); loadedAt = m; return; }
            const old = pg; pg = next; loadedAt = m; setTimeout(() => old.close().catch(() => {}), 30000);
          });
          lock = run.catch(() => {}); await run;
        } catch (e) { console.error("snapshot sync failed", (e as Error)?.message); }
        finally { syncing = null; }
      })());
    } : undefined;
    const q: Conn = { query: async (s, p) => { const r = await pg.query(s, p as any[]); return { rows: r.rows as any[], rowCount: r.affectedRows ?? r.rows.length }; } };
    backend = {
      kind: "pglite", q, persist, sync,
      tx(fn) { // PGlite is single-connection: serialize transactions
        const run = lock.then(async () => { await pg.exec("BEGIN"); try { const r = await als.run(q, fn); await pg.exec("COMMIT"); await persist?.(); return r; } catch (e) { await pg.exec("ROLLBACK"); throw e; } });
        lock = run.catch(() => {}); return run;
      },
    };
  }
  await backend.q.query("SELECT pg_advisory_lock(727001)", []);
  try { for (const stmt of SCHEMA.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) await backend.q.query(stmt, []); }
  finally { await backend.q.query("SELECT pg_advisory_unlock(727001)", []); }
  return backend;
}
const backend = () => (globalThis.__dbp ??= open());
export const dbKind = async () => (await backend()).kind;

const toPg = (sql: string) => { let i = 0; return sql.replace(/\?/g, () => `$${++i}`); };
type P = string | number | null | bigint | boolean;
export const bootCtx = new AsyncLocalStorage<boolean>();
async function exec(sql: string, p: P[]) {
  const b = await backend();
  // Every query waits for first-run seeding, so pages rendering in parallel with the layout never see an empty DB.
  if (!bootCtx.getStore()) { if (!als.getStore()) await b.sync?.(); await (await import("./seed")).bootstrap(); }
  return (als.getStore() ?? b.q).query(toPg(sql), p.map((x) => (typeof x === "bigint" ? Number(x) : x)));
}
export async function all<T = any>(sql: string, ...p: P[]): Promise<T[]> { return (await exec(sql, p)).rows as T[]; }
export async function get<T = any>(sql: string, ...p: P[]): Promise<T | undefined> { return (await exec(sql, p)).rows[0] as T | undefined; }
const NO_ID = /^\s*INSERT\s+INTO\s+(settings|sessions|profile_drafts|training_attempts)\b/i;
/** Returns { id } of an inserted row (auto RETURNING id) and { count } of affected rows. */
export async function run(sql: string, ...p: P[]): Promise<{ id: number; count: number }> {
  const ins = /^\s*INSERT/i.test(sql) && !NO_ID.test(sql) && !/RETURNING/i.test(sql);
  const r = await exec(ins ? `${sql} RETURNING id` : sql, p);
  const b = await backend(); if (b.persist && !als.getStore()) await b.persist();
  return { id: ins ? Number(r.rows[0]?.id) : 0, count: r.rowCount ?? 0 };
}
export async function tx<T>(fn: () => Promise<T>): Promise<T> {
  if (als.getStore()) return fn(); // already inside a transaction
  return (await backend()).tx(fn);
}
export async function audit(userId: number | null, action: string, detail?: string) {
  await run("INSERT INTO audit_log (user_id, action, detail) VALUES (?,?,?)", userId, action, detail ?? null);
}
export async function getSetting(key: string, fallback = ""): Promise<string> { return (await get<{ value: string }>("SELECT value FROM settings WHERE key=?", key))?.value ?? fallback; }
export async function setSetting(key: string, value: string) { await run("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", key, value); }
export const json = <T,>(s: string | null | undefined, d: T): T => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "item";
}
export async function uniqueSlug(table: "graduates" | "projects", base: string): Promise<string> {
  let s = slugify(base), n = 1;
  while (await get(`SELECT 1 FROM ${table} WHERE slug=?`, s)) s = `${slugify(base)}-${++n}`;
  return s;
}
