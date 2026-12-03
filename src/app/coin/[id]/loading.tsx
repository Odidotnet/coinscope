// ============================================================
// CoinScope — Coin Detail Loading State
// ============================================================

import { Skeleton } from "@/components/ui/skeleton";

export default function CoinDetailLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border px-4">
        <div className="container mx-auto flex h-16 items-center justify-between gap-4">
          <Skeleton className="h-8 w-36" />
          <Skeleton className="h-9 w-64" />
        </div>
      </div>

      <div className="container mx-auto px-4 py-6 space-y-6">
        <Skeleton className="h-4 w-40" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-10 w-48" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="lg:col-span-2 h-[440px] rounded-xl" />
          <div className="space-y-6">
            <Skeleton className="h-44 rounded-xl" />
            <Skeleton className="h-72 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
