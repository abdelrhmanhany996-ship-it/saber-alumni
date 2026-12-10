import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import fs from "node:fs";

const DB_PATH = process.env.DATABASE_PATH ?? (process.env.VERCEL ? "/tmp/alumni.db" : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "alumni.db"));

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, password_hash TEXT NOT NULL,
  name TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('admin','editor','graduate')),
  active INTEGER NOT NULL DEFAULT 1, graduate_id INTEGER REFERENCES graduates(id) ON DELETE SET NULL,
  failed_logins INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS courses (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, name_en TEXT NOT NULL, name_ar TEXT NOT NULL DEFAULT '',
  specialization TEXT NOT NULL, instructor TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS batches (
  id INTEGER PRIMARY KEY, course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL, graduation_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_batches_course ON batches(course_id);

-- Training OS adapter tables: mirror of the existing Training Management System.
-- Replace these with a view / foreign data wrapper over the real Training OS database.
CREATE TABLE IF NOT EXISTS training_students (
  id INTEGER PRIMARY KEY, external_ref TEXT UNIQUE, full_name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT,
  course_id INTEGER NOT NULL REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id),
  status TEXT NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','completed','dropped')),
  completed_at TEXT, certificate_code TEXT, graduate_id INTEGER UNIQUE REFERENCES graduates(id) ON DELETE SET NULL,
  is_sample INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS training_student_projects (
  id INTEGER PRIMARY KEY, student_id INTEGER NOT NULL REFERENCES training_students(id) ON DELETE CASCADE,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', software TEXT NOT NULL DEFAULT '[]',
  cover TEXT, images TEXT NOT NULL DEFAULT '[]', completed_at TEXT
);

CREATE TABLE IF NOT EXISTS graduates (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE,
  student_id INTEGER UNIQUE REFERENCES training_students(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL, title TEXT NOT NULL DEFAULT '', specialization TEXT NOT NULL DEFAULT '',
  company TEXT NOT NULL DEFAULT '', location TEXT NOT NULL DEFAULT '', years_exp INTEGER NOT NULL DEFAULT 0,
  employment_status TEXT NOT NULL DEFAULT 'seeking' CHECK (employment_status IN ('employed','freelance','seeking','studying')),
  available INTEGER NOT NULL DEFAULT 0, verified INTEGER NOT NULL DEFAULT 0, featured INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  bio TEXT NOT NULL DEFAULT '', summary TEXT NOT NULL DEFAULT '', achievements TEXT NOT NULL DEFAULT '', interests TEXT NOT NULL DEFAULT '',
  photo TEXT, cover TEXT, cv TEXT, linkedin TEXT, behance TEXT, website TEXT,
  email TEXT, phone TEXT, show_email INTEGER NOT NULL DEFAULT 0, show_phone INTEGER NOT NULL DEFAULT 0,
  course_id INTEGER REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id), graduation_date TEXT,
  is_sample INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_grad_status ON graduates(status, featured);
CREATE INDEX IF NOT EXISTS idx_grad_course ON graduates(course_id);

CREATE TABLE IF NOT EXISTS experiences (
  id INTEGER PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  company TEXT NOT NULL, position TEXT NOT NULL, start_date TEXT NOT NULL, end_date TEXT, is_current INTEGER NOT NULL DEFAULT 0,
  responsibilities TEXT NOT NULL DEFAULT '', achievements TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_exp_grad ON experiences(graduate_id);
CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  name TEXT NOT NULL COLLATE NOCASE, level INTEGER NOT NULL DEFAULT 3 CHECK (level BETWEEN 1 AND 5),
  UNIQUE (graduate_id, name)
);
CREATE INDEX IF NOT EXISTS idx_skill_name ON skills(name);
CREATE TABLE IF NOT EXISTS graduate_courses (
  id INTEGER PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id), batch_id INTEGER REFERENCES batches(id),
  graduation_date TEXT, instructor TEXT, certificate_code TEXT, certificate_file TEXT, achievements TEXT NOT NULL DEFAULT '',
  UNIQUE (graduate_id, course_id)
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY, slug TEXT NOT NULL UNIQUE, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('course','professional')), title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT '', course_id INTEGER REFERENCES courses(id), software TEXT NOT NULL DEFAULT '[]',
  completed_at TEXT, cover TEXT, images TEXT NOT NULL DEFAULT '[]', before_img TEXT, after_img TEXT, links TEXT NOT NULL DEFAULT '[]',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')), reject_reason TEXT,
  featured INTEGER NOT NULL DEFAULT 0, training_project_id INTEGER UNIQUE REFERENCES training_student_projects(id) ON DELETE SET NULL,
  is_sample INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_proj_grad ON projects(graduate_id, status);
CREATE INDEX IF NOT EXISTS idx_proj_status ON projects(status, featured);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY, graduate_id INTEGER NOT NULL REFERENCES graduates(id) ON DELETE CASCADE,
  from_name TEXT NOT NULL, from_email TEXT NOT NULL, body TEXT NOT NULL, read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY, user_id INTEGER, action TEXT NOT NULL, detail TEXT, at TEXT NOT NULL DEFAULT (datetime('now'))
);
`;

declare global { var __db: DatabaseSync | undefined; }

function open(): DatabaseSync {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  return db;
}
export const db: DatabaseSync = (globalThis.__db ??= open());

type P = string | number | null | bigint;
export function all<T = any>(sql: string, ...p: P[]): T[] { return db.prepare(sql).all(...p) as T[]; }
export function get<T = any>(sql: string, ...p: P[]): T | undefined { return db.prepare(sql).get(...p) as T | undefined; }
export function run(sql: string, ...p: P[]) { return db.prepare(sql).run(...p); }
export function tx<T>(fn: () => T): T {
  db.exec("BEGIN");
  try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
}
export function audit(userId: number | null, action: string, detail?: string) {
  run("INSERT INTO audit_log (user_id, action, detail) VALUES (?,?,?)", userId, action, detail ?? null);
}
export function getSetting(key: string, fallback = ""): string { return get<{ value: string }>("SELECT value FROM settings WHERE key=?", key)?.value ?? fallback; }
export function setSetting(key: string, value: string) { run("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", key, value); }
export const json = <T,>(s: string | null | undefined, d: T): T => { try { return s ? JSON.parse(s) : d; } catch { return d; } };
export function slugify(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "item";
}
export function uniqueSlug(table: "graduates" | "projects", base: string): string {
  let s = slugify(base), n = 1;
  while (get(`SELECT 1 FROM ${table} WHERE slug=?`, s)) s = `${slugify(base)}-${++n}`;
  return s;
}
