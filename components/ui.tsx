import Link from "next/link";
import { Inbox, ChevronLeft, ChevronRight } from "lucide-react";

export function EmptyState({ title, desc, action }: { title: string; desc?: string; action?: React.ReactNode }) {
  return (
    <div className="border border-dashed border-line py-20 px-6 text-center">
      <Inbox className="mx-auto text-orange mb-5" size={34} strokeWidth={1.25} />
      <h3 className="display text-3xl mb-2">{title}</h3>
      {desc && <p className="text-muted max-w-md mx-auto">{desc}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
export const Skeleton = ({ className = "" }: { className?: string }) => <div className={`skeleton ${className}`} aria-hidden="true" />;
export function GridSkeleton({ n = 8, ratio = "aspect-[4/5]" }: { n?: number; ratio?: string }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" aria-busy="true">{Array.from({ length: n }, (_, i) => <div key={i}><Skeleton className={`${ratio} w-full`} /><Skeleton className="h-4 w-2/3 mt-4" /><Skeleton className="h-3 w-1/2 mt-2" /></div>)}</div>;
}
export function FilterBarSkeleton({ n = 8 }: { n?: number }) {
  return (
    <div className="mb-10">
      <Skeleton className="h-[46px] w-full" />
      <div className="hidden lg:grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
        {Array.from({ length: n }, (_, i) => <div key={i}><Skeleton className="h-4 w-16 mb-2" /><Skeleton className="h-[46px] w-full" /></div>)}
      </div>
    </div>
  );
}
export function SectionHead({ eyebrow, title, sub, action }: { eyebrow?: string; title: React.ReactNode; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-6 mb-10 md:mb-14">
      <div>
        {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
        <h2 className="display text-5xl md:text-7xl">{title}</h2>
        {sub && <p className="text-ink2 mt-4 max-w-xl">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
export function Pagination({ page, pages, href, t }: { page: number; pages: number; href: (p: number) => string; t: { prev: string; next: string } }) {
  if (pages <= 1) return null;
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
  return (
    <nav aria-label="Pagination" className="flex items-center justify-center gap-2 mt-14 flex-wrap">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-line btn-sm" aria-label={t.prev}><ChevronLeft size={16} className="rtl:rotate-180" /></Link>}
      {nums.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && nums[i - 1] !== n - 1 && <span className="text-muted px-1">…</span>}
          <Link href={href(n)} aria-current={n === page ? "page" : undefined} className={`btn btn-sm ${n === page ? "btn-red" : "btn-line"}`}>{n}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn btn-line btn-sm" aria-label={t.next}><ChevronRight size={16} className="rtl:rotate-180" /></Link>}
    </nav>
  );
}
export function Stars({ n }: { n: number }) {
  return <span className="inline-flex gap-1" role="img" aria-label={`${n}/5`}>{[1, 2, 3, 4, 5].map((i) => <span key={i} className="h-[3px] w-5" style={{ background: i <= n ? "var(--orange)" : "var(--border)" }} />)}</span>;
}
