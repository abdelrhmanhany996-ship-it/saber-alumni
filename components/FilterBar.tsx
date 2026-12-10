"use client";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useI18n } from "./DictProvider";

export type FieldDef =
  | { name: string; label: string; type: "select"; options: { value: string; label: string }[] }
  | { name: string; label: string; type: "check" };

export function FilterBar({ fields, searchPlaceholder, total }: { fields: FieldDef[]; searchPlaceholder: string; total: number }) {
  const { t } = useI18n();
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [open, setOpen] = useState(false);
  useEffect(() => setQ(sp.get("q") ?? ""), [sp]);
  const push = (key: string, val: string) => {
    const n = new URLSearchParams(sp.toString());
    if (val) n.set(key, val); else n.delete(key);
    n.delete("page");
    start(() => router.push(`${path}${n.size ? "?" + n : ""}`, { scroll: false }));
  };
  useEffect(() => { const h = setTimeout(() => { if (q !== (sp.get("q") ?? "")) push("q", q.trim()); }, 350); return () => clearTimeout(h); }, [q]); // eslint-disable-line
  const active = [...sp.keys()].filter((k) => k !== "page" && k !== "sort").length;
  return (
    <div className="mb-10" aria-busy={pending}>
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={18} className="absolute start-4 top-1/2 -translate-y-1/2 text-orange" aria-hidden="true" />
          <input className="field ps-12" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} />
        </div>
        <button className="btn btn-line lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open}><SlidersHorizontal size={16} />{active > 0 && <span className="text-orange">{active}</span>}</button>
      </div>
      <div className={`${open ? "grid" : "hidden"} lg:grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4`}>
        {fields.map((f) => f.type === "select" ? (
          <div key={f.name}>
            <label className="label" htmlFor={`f-${f.name}`}>{f.label}</label>
            <select id={`f-${f.name}`} className="field" value={sp.get(f.name) ?? ""} onChange={(e) => push(f.name, e.target.value)}>
              <option value="">{t("f.all")}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        ) : (
          <label key={f.name} className="flex items-center gap-3 border border-line bg-input px-4 min-h-[46px] mt-[1.65rem] cursor-pointer hover:border-orange">
            <input type="checkbox" className="accent-[#C9341D] w-4 h-4" checked={sp.get(f.name) === "1"} onChange={(e) => push(f.name, e.target.checked ? "1" : "")} />
            <span className="text-sm">{f.label}</span>
          </label>
        ))}
      </div>
      <div className="flex items-center justify-between mt-5 text-sm text-muted">
        <span><b className="text-ink">{total}</b> {t("f.results")}</span>
        {active > 0 && <button className="inline-flex items-center gap-1 hover:text-orange" onClick={() => start(() => router.push(path, { scroll: false }))}><X size={14} />{t("f.reset")}</button>}
      </div>
    </div>
  );
}
