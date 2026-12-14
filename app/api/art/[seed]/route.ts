import { artSvg, heroSvg } from "@/lib/art";
export async function GET(req: Request, { params }: { params: Promise<{ seed: string }> }) {
  const { seed } = await params;
  const u = new URL(req.url);
  const w = Math.min(2400, Math.max(200, Number(u.searchParams.get("w")) || 1600));
  const h = Math.min(1600, Math.max(200, Number(u.searchParams.get("h")) || 1000));
  return new Response(seed === "saber-hero" ? heroSvg(w, h) : artSvg(decodeURIComponent(seed).slice(0, 80), w, h), {
    headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" },
  });
}
