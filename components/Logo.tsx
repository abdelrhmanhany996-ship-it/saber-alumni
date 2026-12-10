/** Placeholder wordmark — swap /components/Logo.tsx for the official SABER GROUP SVG asset when available. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`} aria-label="SABER GROUP">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" fill="#C9341D" /><path d="M9 21.5c1.6 1.4 3.8 2 6.3 2 3.2 0 5.2-1.3 5.2-3.4 0-5-11.2-2.2-11.2-8.7 0-2.6 2.4-4.4 6.2-4.4 2.3 0 4.2.5 5.7 1.6" fill="none" stroke="#fff" strokeWidth="2.6" /></svg>
      <span className="display text-[1.55rem] leading-none tracking-[.08em]" dir="ltr" style={{ fontFamily: "var(--font-bebas)" }}>SABER <span className="text-orange">GROUP</span></span>
    </span>
  );
}
