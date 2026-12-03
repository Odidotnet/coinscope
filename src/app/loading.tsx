// ============================================================
// CoinScope — Root Loading State
// ============================================================

import { Skeleton, SkeletonRow } from "@/components/ui/skeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-background">
      {/* Top Bar Skeleton */}
      <div className="border-b border-border bg-card/60 px-4 py-2.5">
        <div className="container mx-auto flex gap-6">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-32 hidden sm:block" />
        </div>
      </div>

      {/* Header Skeleton */}
      <div className="border-b border-border px-4">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-9 w-64" />
        </div>
      </div>

      {/* Content Skeleton */}
      <div className="container mx-auto px-4 py-8 space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-80 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonRow key={i} cols={7} />
          ))}
        </div>
      </div>
    </div>
  );
}
