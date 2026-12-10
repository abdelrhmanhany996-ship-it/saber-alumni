"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
export function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(to); return; }
    const s = performance.now(), d = 1400;
    let raf = 0;
    const f = (n: number) => { const p = Math.min(1, (n - s) / d); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    const fallback = setTimeout(() => setV(to), d + 300);
    return () => { cancelAnimationFrame(raf); clearTimeout(fallback); };
  }, [inView, to]);
  return <span ref={ref} aria-label={String(to)}>{v}</span>;
}
