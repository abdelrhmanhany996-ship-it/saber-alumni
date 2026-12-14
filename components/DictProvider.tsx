"use client";
import { createContext, useContext } from "react";
import type { Dict, Key, Locale } from "@/lib/i18n";
const Ctx = createContext<{ locale: Locale; t: Dict } | null>(null);
export function DictProvider({ locale, t, children }: { locale: Locale; t: Dict; children: React.ReactNode }) {
  return <Ctx.Provider value={{ locale, t }}>{children}</Ctx.Provider>;
}
export function useI18n() { const c = useContext(Ctx); if (!c) throw new Error("DictProvider missing"); return { locale: c.locale, t: (k: Key) => c.t[k] }; }
/** Inline bilingual text on client screens: b("English", "العربية"). */
export function useBi() { const c = useContext(Ctx); const ar = c?.locale === "ar"; return (e: string, a: string) => (ar ? a : e); }
