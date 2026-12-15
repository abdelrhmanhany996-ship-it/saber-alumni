import { GridSkeleton, FilterBarSkeleton, Skeleton } from "@/components/ui";
export default function Loading() {
  return (
    <div className="wrap section">
      <Skeleton className="h-10 md:h-20 w-2/3 mb-4" />
      <Skeleton className="h-5 w-1/3 mb-12" />
      <FilterBarSkeleton />
      <GridSkeleton n={8} />
    </div>
  );
}
