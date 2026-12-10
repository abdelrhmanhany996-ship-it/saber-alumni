import { avatarSvg } from "@/lib/art";
export async function GET(req: Request) {
  const name = (new URL(req.url).searchParams.get("name") ?? "SG").slice(0, 60);
  return new Response(avatarSvg(name), { headers: { "Content-Type": "image/svg+xml", "Cache-Control": "public, max-age=31536000, immutable", "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'" } });
}
