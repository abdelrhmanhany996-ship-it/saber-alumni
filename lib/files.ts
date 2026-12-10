import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";

export const UPLOAD_DIR = process.env.UPLOAD_DIR ?? (process.env.VERCEL ? "/tmp/uploads" : path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "uploads"));

const IMG: Record<string, { ext: string; magic: (b: Buffer) => boolean }> = {
  "image/jpeg": { ext: "jpg", magic: (b) => b[0] === 0xff && b[1] === 0xd8 },
  "image/png": { ext: "png", magic: (b) => b.subarray(1, 4).toString() === "PNG" },
  "image/webp": { ext: "webp", magic: (b) => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP" },
};
const PDF = { ext: "pdf", magic: (b: Buffer) => b.subarray(0, 5).toString() === "%PDF-" };

export const MIME_BY_EXT: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" };

/** Validates by declared type, size AND magic bytes. Returns public URL or throws a user-safe Error. */
export async function saveUpload(file: File, kind: "image" | "pdf"): Promise<string> {
  const max = kind === "image" ? 8 * 1024 * 1024 : 10 * 1024 * 1024;
  if (file.size === 0) throw new Error("Empty file");
  if (file.size > max) throw new Error(`File too large (max ${max / 1024 / 1024}MB)`);
  const buf = Buffer.from(await file.arrayBuffer());
  const spec = kind === "pdf" ? (file.type === "application/pdf" ? PDF : undefined) : IMG[file.type];
  if (!spec || !spec.magic(buf)) throw new Error(kind === "pdf" ? "Only PDF files are allowed" : "Only JPG, PNG or WebP images are allowed");
  const name = `${crypto.randomBytes(16).toString("hex")}.${spec.ext}`;
  // Production: Vercel Blob (public, immutable URLs). Fallback: local disk served by /files/[name].
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const b = await put(`alumni/${name}`, buf, { access: "public", contentType: MIME_BY_EXT[spec.ext], addRandomSuffix: false, allowOverwrite: false });
    return b.url;
  }
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name), buf, { mode: 0o640 });
  return `/files/${name}`;
}
