"use client";
import { Copy } from "lucide-react";
import { useToast } from "./Toast";
import { useI18n } from "./DictProvider";
export function CopyButton({ value }: { value: string }) {
  const toast = useToast(); const { t } = useI18n();
  return <button onClick={() => navigator.clipboard.writeText(value).then(() => toast(t("p.copied")))} className="text-muted hover:text-orange p-1" aria-label={t("p.copy")}><Copy size={14} /></button>;
}
