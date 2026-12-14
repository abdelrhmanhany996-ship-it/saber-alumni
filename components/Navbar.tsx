"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Languages, LogOut } from "lucide-react";
import { Logo } from "./Logo";
import { useI18n } from "./DictProvider";
import { setLocale, signOut } from "@/lib/actions/session";
import { useRouter } from "next/navigation";

export function Navbar({ user }: { user: { name: string; role: string } | null }) {
  const { t, locale } = useI18n();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [, start] = useTransition();
  useEffect(() => setOpen(false), [path]);
  const links = [
    { href: "/", label: t("nav.home") }, { href: "/graduates", label: t("nav.graduates") },
    { href: "/projects", label: t("nav.projects") }, { href: "/top-students", label: t("nav.top") }, { href: "/about", label: t("nav.about") },
  ];
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const acct = user ? (user.role === "graduate" ? { href: "/dashboard", label: t("nav.dashboard") } : { href: "/admin", label: t("nav.admin") }) : { href: "/login", label: t("nav.login") };
  const toggleLang = () => start(async () => { await setLocale(locale === "ar" ? "en" : "ar"); router.refresh(); });
  return (
    <header className="sticky top-0 z-50 bg-nav/95 backdrop-blur border-b border-divider">
      <div className="wrap flex items-center justify-between h-[72px]">
        <Link href="/" aria-label="SABER GROUP Alumni — Home"><Logo /></Link>
        <nav className="hidden lg:flex items-center gap-9" aria-label="Primary">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={active(l.href) ? "page" : undefined}
              className={`relative py-2 text-[.78rem] font-bold uppercase tracking-[.18em] transition-colors rtl:tracking-normal rtl:text-[.95rem] ${active(l.href) ? "text-orange" : "text-ink2 hover:text-ink"}`}>
              {l.label}
              {active(l.href) && <motion.span layoutId="nav-ind" className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-orange" />}
            </Link>
          ))}
        </nav>
        <div className="hidden lg:flex items-center gap-3">
          <button onClick={toggleLang} className="btn btn-ghost btn-sm" aria-label="Switch language"><Languages size={16} />{locale === "ar" ? "EN" : "عربي"}</button>
          <Link href={acct.href} className="btn btn-red btn-sm">{user ? user.name.split(" ")[0] + " · " + acct.label : acct.label}</Link>
          {user && <form action={signOut}><button className="btn btn-line btn-sm" aria-label={t("nav.logout")}><LogOut size={15} /></button></form>}
        </div>
        <button className="lg:hidden p-2 -me-2" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={t("nav.menu")}>{open ? <X /> : <Menu />}</button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav id="mobile-nav" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="lg:hidden overflow-hidden border-t border-divider bg-nav" aria-label="Mobile">
            <div className="wrap py-6 flex flex-col gap-1">
              {links.map((l) => <Link key={l.href} href={l.href} className={`display text-4xl py-3 ${active(l.href) ? "text-orange" : ""}`}>{l.label}</Link>)}
              <div className="flex gap-3 mt-5 flex-wrap">
                <Link href={acct.href} className="btn btn-red">{acct.label}</Link>
                <button onClick={toggleLang} className="btn btn-line"><Languages size={16} />{locale === "ar" ? "English" : "العربية"}</button>
                {user && <form action={signOut}><button className="btn btn-line">{t("nav.logout")}</button></form>}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
