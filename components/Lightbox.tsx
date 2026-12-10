"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X, Maximize2 } from "lucide-react";
import { useI18n } from "./DictProvider";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [idx, setIdx] = useState<number | null>(null);
  const { t, locale } = useI18n();
  const closeRef = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = (i: number) => { opener.current = document.activeElement as HTMLElement; setIdx(i); };
  const close = useCallback(() => { setIdx(null); opener.current?.focus(); }, []);
  const step = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);
  const rtl = locale === "ar";
  useEffect(() => {
    if (idx === null) return;
    document.body.style.overflow = "hidden"; closeRef.current?.focus();
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(rtl ? -1 : 1);
      if (e.key === "ArrowLeft") step(rtl ? 1 : -1);
      if (e.key === "Tab") { e.preventDefault(); closeRef.current?.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [idx, close, step, rtl]);
  return (
    <>
      <div className="flex flex-col gap-4 md:gap-6">
        {images.map((src, i) => (
          <button key={src + i} onClick={() => open(i)} className="group relative zoom block w-full aspect-[16/10] cursor-zoom-in" aria-label={`${t("pd.fullscreen")}: ${alt} ${i + 1}`}>
            <img src={src} alt={`${alt} — ${i + 1}`} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
            <span className="absolute top-4 end-4 bg-bg/80 border border-line p-2 opacity-0 group-hover:opacity-100 transition-opacity"><Maximize2 size={16} className="text-orange" /></span>
          </button>
        ))}
      </div>
      <AnimatePresence>
        {idx !== null && (
          <motion.div role="dialog" aria-modal="true" aria-label={alt} className="fixed inset-0 z-[150] bg-black/95 flex items-center justify-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={close}>
            <button ref={closeRef} onClick={close} aria-label={t("lb.close")} className="absolute top-5 end-5 p-3 border border-line bg-bg hover:border-orange hover:text-orange z-10"><X size={22} /></button>
            {images.length > 1 && <>
              <button onClick={(e) => { e.stopPropagation(); step(-1); }} aria-label={t("lb.prev")} className="absolute start-4 top-1/2 -translate-y-1/2 p-3 border border-line bg-bg hover:border-orange hover:text-orange z-10"><ChevronLeft size={22} className="rtl:rotate-180" /></button>
              <button onClick={(e) => { e.stopPropagation(); step(1); }} aria-label={t("lb.next")} className="absolute end-4 top-1/2 -translate-y-1/2 p-3 border border-line bg-bg hover:border-orange hover:text-orange z-10"><ChevronRight size={22} className="rtl:rotate-180" /></button>
            </>}
            <motion.img key={idx} src={images[idx]} alt={`${alt} — ${idx + 1}`} onClick={(e) => e.stopPropagation()} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="max-w-[94vw] max-h-[88dvh] object-contain" />
            <div className="absolute bottom-5 inset-x-0 text-center text-sm text-ink2" aria-live="polite">{idx + 1} / {images.length}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function BeforeAfter({ before, after, labels }: { before: string; after: string; labels: [string, string] }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="relative aspect-[16/10] select-none overflow-hidden border border-line bg-surface">
      <img src={after} alt={labels[1]} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
      <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
        <img src={before} alt={labels[0]} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
      </div>
      <span className="absolute top-4 start-4 bg-bg/80 px-3 py-1 text-xs tracking-widest uppercase">{labels[0]}</span>
      <span className="absolute top-4 end-4 bg-red px-3 py-1 text-xs tracking-widest uppercase">{labels[1]}</span>
      <div className="absolute inset-y-0 w-px bg-orange pointer-events-none" style={{ left: `${pos}%` }}><span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 border border-orange bg-bg grid place-items-center text-orange text-xs">⇆</span></div>
      <input type="range" min={0} max={100} value={pos} onChange={(e) => setPos(+e.target.value)} aria-label={`${labels[0]} / ${labels[1]}`} dir="ltr" className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize" />
    </div>
  );
}
