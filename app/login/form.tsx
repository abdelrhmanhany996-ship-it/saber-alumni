"use client";
import { useState, useTransition } from "react";
import { signIn } from "@/lib/actions/session";
import { useI18n } from "@/components/DictProvider";
import { Lock } from "lucide-react";

export function LoginForm({ next }: { next: string }) {
  const { t } = useI18n();
  const [s, setS] = useState<{ error?: string }>();
  const [pending, start] = useTransition();
  const msg = s?.error === "locked" ? t("login.locked") : s?.error === "inactive" ? t("login.inactive") : s?.error === "not_eligible" ? t("login.notEligible") : s?.error === "training_off" ? t("login.trainingOff") : s?.error ? t("login.invalid") : null;
  return (
    <div className="wrap section grid lg:grid-cols-2 gap-16 items-center min-h-[70vh]">
      <div>
        <p className="eyebrow mb-4">{t("login.brand")}</p>
        <h1 className="display text-6xl md:text-8xl">{t("login.title")}</h1>
        <p className="display tone-orange text-3xl md:text-4xl mt-3">{t("hero.sub")}</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(async () => setS(await signIn(undefined, fd))); }} className="card cut p-8 md:p-10 space-y-5 max-w-lg w-full">
        <input type="hidden" name="next" value={next} />
        <p className="text-ink2 text-sm">{t("login.sub")}</p>
        <div><label className="label" htmlFor="email">{t("login.email")}</label><input id="email" name="email" type="text" autoComplete="username" required maxLength={200} className="field" dir="ltr" /></div>
        <div><label className="label" htmlFor="password">{t("login.password")}</label><input id="password" name="password" type="password" autoComplete="current-password" required className="field" /></div>
        {msg && <p role="alert" className="text-sm border border-err text-[#e26a6a] px-4 py-3">{msg}</p>}
        <button className="btn btn-red w-full" disabled={pending}><Lock size={15} />{pending ? t("loading") : t("login.submit")}</button>
        <p className="text-xs text-muted">{t("login.trainingHelp")}</p>
        <p className="text-xs text-muted">{t("login.help")}</p>
      </form>
    </div>
  );
}
