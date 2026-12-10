"use client";
import { useI18n } from "@/components/DictProvider";
export default function Err({ reset }: { error: Error; reset: () => void }) {
  const { t } = useI18n();
  return <div className="wrap section text-center min-h-[60vh] grid place-content-center"><h1 className="display text-6xl">{t("err.title")}</h1><button onClick={reset} className="btn btn-red mx-auto mt-8">{t("err.retry")}</button></div>;
}
