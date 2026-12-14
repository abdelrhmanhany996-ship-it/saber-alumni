import Link from "next/link";
import { getT } from "@/lib/i18n";
export default async function NotFound() {
  const t = await getT();
  return <div className="wrap section text-center min-h-[60vh] grid place-content-center"><p className="display tone-orange text-[10rem] leading-none">404</p><h1 className="display text-5xl">{t("nf.title")}</h1><p className="text-muted mt-3">{t("nf.desc")}</p><Link href="/" className="btn btn-red mx-auto mt-8">{t("nav.home")}</Link></div>;
}
