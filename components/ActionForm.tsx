"use client";
import { useRef, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "./Toast";
import { useI18n } from "./DictProvider";
import type { Result } from "@/lib/validation";
import { msgAr } from "./msgAr";

export function ActionForm({ action, children, submit, className = "space-y-5", resetOnOk, submitClass = "btn btn-red", hideSubmit }: {
  action: (s: Result | undefined, fd: FormData) => Promise<Result>; children: React.ReactNode; submit?: string; className?: string; resetOnOk?: boolean; submitClass?: string; hideSubmit?: boolean;
}) {
  const [pending, start] = useTransition();
  const toast = useToast(); const router = useRouter(); const { t, locale } = useI18n(); const tr = (m?: string) => (m && locale === "ar" ? msgAr(m) : m);
  const ref = useRef<HTMLFormElement>(null);
  // Manual submit (not <form action>) so React 19 does not wipe the user's input when validation fails.
  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    start(async () => {
      let s: Result;
      try { s = await action(undefined, fd); } catch { s = { error: t("error") }; }
      if (s.ok) { s.secret ? toast(`${tr(s.info) ?? ""} ${s.secret}`, "ok", 90000) : toast(tr(s.info) ?? t("saved")); if (resetOnOk) ref.current?.reset(); router.refresh(); }
      else if (s.error) toast(tr(s.error)!, "err");
    });
  };
  return (
    <form ref={ref} onSubmit={onSubmit} className={className}>
      {children}
      {!hideSubmit && <button className={submitClass} disabled={pending}>{pending ? t("loading") : submit ?? t("save")}</button>}
    </form>
  );
}

/** Calls a server action with a confirm step; used for deletes and one-click admin operations. */
export function ActionButton({ action, args = [], children, confirm, className = "btn btn-line btn-sm", label }: {
  action: (...a: any[]) => Promise<Result | void>; args?: unknown[]; children: React.ReactNode; confirm?: string; className?: string; label?: string;
}) {
  const toast = useToast(); const router = useRouter(); const { t, locale } = useI18n(); const [pending, start] = useTransition(); const tr = (m?: string) => (m && locale === "ar" ? msgAr(m) : m);
  return (
    <button type="button" className={className} disabled={pending} aria-label={label}
      onClick={() => { if (confirm && !window.confirm(confirm)) return; start(async () => { const r = await action(...args); if (r && r.error) toast(tr(r.error)!, "err"); else { r?.secret ? toast(`${tr(r.info) ?? ""} ${r.secret}`, "ok", 90000) : toast(tr(r?.info) ?? t("saved")); router.refresh(); } }); }}>
      {children}
    </button>
  );
}
