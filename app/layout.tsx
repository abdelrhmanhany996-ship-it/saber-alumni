import type { Metadata, Viewport } from "next";
import { Bebas_Neue, Inter, Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToastProvider } from "@/components/Toast";
import { getLocale, dict } from "@/lib/i18n";
import { currentUser } from "@/lib/auth";
import { PageTransition } from "@/components/PageTransition";
import { DictProvider } from "@/components/DictProvider";

const bebas = Bebas_Neue({ weight: "400", subsets: ["latin"], variable: "--font-bebas", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3000"),
  title: { default: "SABER GROUP Alumni — Where Talent Meets Opportunity", template: "%s · SABER GROUP Alumni" },
  description: "Discover exceptional talent, explore creative portfolios, and connect with the next generation of industry professionals.",
  openGraph: { siteName: "SABER GROUP Alumni", type: "website" },
};
export const viewport: Viewport = { themeColor: "#080808", colorScheme: "dark" };

import { bootstrap } from "@/lib/seed";
import { stats as getStats } from "@/lib/queries";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  await cookies();
  await bootstrap();
  const sampleOnly = (await getStats()).sample;
  const locale = await getLocale();
  const t = await dict(locale);
  const user = await currentUser();
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${bebas.variable} ${inter.variable} ${cairo.variable}`}>
      <body>
        <div className="sg-branded-loader" dir="ltr" role="status" aria-live="polite" aria-label="Loading">
          <div className="sg-loader-grid" aria-hidden="true" />
          <div className="sg-loader-content">
            <div className="sg-loader-logo-wrap">
              <span className="sg-loader-orbit sg-loader-orbit-outer" aria-hidden="true" />
              <span className="sg-loader-orbit sg-loader-orbit-inner" aria-hidden="true" />
              <img src="/saber-group-logo.png" alt="Saber Group" className="sg-loader-logo" />
            </div>
            <div className="sg-loader-copy"><span className="sg-loader-kicker">{locale === "ar" ? "صابر جروب / بوابة الخريجين" : "SABER GROUP / ALUMNI PORTAL"}</span><p>{locale === "ar" ? "جارٍ تجهيز البوابة" : "Preparing the portal"}</p></div>
            <div className="sg-loader-progress" aria-hidden="true"><span /></div>
            <span className="sg-loader-status"><i /> {locale === "ar" ? "جارٍ التحميل" : "SYSTEM LOADING"}</span>
          </div>
        </div>
        <DictProvider locale={locale} t={t}>
          <ToastProvider>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-red focus:px-4 focus:py-2">Skip to content</a>
            {sampleOnly && <div className="bg-red text-white text-center text-[.7rem] font-bold tracking-[.14em] uppercase py-2 px-4" role="note">{t["sample.banner"]}</div>}
            <Navbar user={user ? { name: user.name, role: user.role } : null} />
            <main id="main"><PageTransition>{children}</PageTransition></main>
            <Footer />
          </ToastProvider>
        </DictProvider>
      </body>
    </html>
  );
}
