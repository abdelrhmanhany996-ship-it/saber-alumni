import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR, MIME_BY_EXT } from "@/lib/files";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[a-f0-9]{32}\.(jpg|png|webp|pdf)$/.test(name)) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(/*turbopackIgnore: true*/ UPLOAD_DIR, name));
    const ext = name.split(".")[1];
    return new Response(new Uint8Array(buf), { headers: {
      "Content-Type": MIME_BY_EXT[ext], "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": ext === "pdf" ? `inline; filename="${name}"` : "inline",
    } });
  } catch { return new Response("Not found", { status: 404 }); }
}
