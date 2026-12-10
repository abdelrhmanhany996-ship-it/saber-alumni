import type { MetadataRoute } from "next";
import { sitemapData } from "@/lib/queries";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.SITE_URL ?? "http://localhost:3000"; const d = await sitemapData();
  return [...["", "/graduates", "/projects", "/about"].map((p) => ({ url: base + p })), ...d.graduates.map((g) => ({ url: `${base}/graduates/${g.slug}` })), ...d.projects.map((p) => ({ url: `${base}/projects/${p.slug}` }))];
}
