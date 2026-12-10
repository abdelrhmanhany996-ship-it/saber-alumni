import { GridSkeleton, Skeleton } from "@/components/ui";
export default function Loading() { return <div className="wrap section"><Skeleton className="h-24 w-2/3 mb-12" /><Skeleton className="h-12 w-full mb-10" /><GridSkeleton n={8} /></div>; }
