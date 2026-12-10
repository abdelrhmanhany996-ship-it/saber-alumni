"use client";
import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/** Accessible modal built on <dialog>: focus trap, ESC, backdrop click, focus restore are native. */
export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal(); else if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={`m-auto border border-line p-0 w-[min(94vw,${wide ? "820px" : "560px"})] max-h-[90dvh] overflow-auto`} style={{ width: `min(94vw, ${wide ? 820 : 560}px)` }}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-divider sticky top-0 bg-card z-10">
        <h2 id="modal-title" className="display text-2xl">{title}</h2>
        <button onClick={onClose} aria-label="Close" className="p-2 text-muted hover:text-orange"><X size={20} /></button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
}
