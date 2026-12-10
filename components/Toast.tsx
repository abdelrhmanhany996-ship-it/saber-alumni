"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, X } from "lucide-react";

type T = { id: number; kind: "ok" | "warn" | "err"; msg: string };
const Ctx = createContext<(msg: string, kind?: T["kind"], ms?: number) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<T[]>([]);
  const push = useCallback((msg: string, kind: T["kind"] = "ok", ms = 4500) => {
    const id = Date.now() + Math.random();
    setItems((s) => [...s, { id, kind, msg }]);
    setTimeout(() => setItems((s) => s.filter((x) => x.id !== id)), 4500);
  }, []);
  const color = { ok: "var(--success)", warn: "var(--warning)", err: "var(--error)" };
  const Icon = { ok: CheckCircle2, warn: AlertTriangle, err: XCircle };
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 end-5 z-[200] flex flex-col gap-2 w-[min(92vw,380px)]" role="region" aria-live="polite" aria-label="Notifications">
        <AnimatePresence>
          {items.map((t) => { const I = Icon[t.kind]; return (
            <motion.div key={t.id} layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 30 }} role={t.kind === "err" ? "alert" : "status"}
              className="flex items-start gap-3 bg-card border border-line p-4 text-sm" style={{ borderInlineStartWidth: 3, borderInlineStartColor: color[t.kind] }}>
              <I size={18} style={{ color: color[t.kind] }} className="mt-0.5 shrink-0" />
              <span className="flex-1 text-ink">{t.msg}</span>
              <button aria-label="Dismiss" onClick={() => setItems((s) => s.filter((x) => x.id !== t.id))} className="text-muted hover:text-orange"><X size={16} /></button>
            </motion.div>); })}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
