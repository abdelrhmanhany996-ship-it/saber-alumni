import Link from "next/link";
import { Logo } from "./Logo";
import { getT } from "@/lib/i18n";
export async function Footer() {
  const t = await getT();
  return (
    <footer className="border-t border-divider bg-nav mt-10">
      <div className="wrap py-16 grid gap-12 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="display text-4xl md:text-5xl mt-8 tone-orange">{t("footer.tag")}</p>
        </div>
        <div>
          <p className="eyebrow mb-5">{t("footer.explore")}</p>
          <ul className="space-y-3 text-ink2">
            <li><Link className="hover:text-orange" href="/graduates">{t("nav.graduates")}</Link></li>
            <li><Link className="hover:text-orange" href="/projects">{t("nav.projects")}</Link></li>
            <li><Link className="hover:text-orange" href="/about">{t("nav.about")}</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5">{t("footer.academy")}</p>
          <ul className="space-y-3 text-ink2">
            <li><Link className="hover:text-orange" href="/login">{t("nav.login")}</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-divider"><div className="wrap py-6 text-xs text-muted flex justify-between flex-wrap gap-2"><span>© {new Date().getFullYear()} SABER GROUP. {t("footer.rights")}</span><span>Alumni Portal</span></div></div>
    </footer>
  );
}
