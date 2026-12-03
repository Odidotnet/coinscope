import { cn } from "@/lib/utils/cn"

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Width shorthand — e.g. "w-24" or "w-full" */
  width?: string
  /** Height shorthand — e.g. "h-4" or "h-8" */
  height?: string
}

function Skeleton({ className, width, height, ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        "skeleton rounded-md",
        width,
        height,
        className
      )}
      aria-hidden="true"
      {...props}
    />
  )
}

/** Row of skeletons for table loading states */
function SkeletonRow({ cols = 6 }: { cols?: number }) {
  return (
    <div className="flex items-center gap-4 px-4 py-3 border-b border-border">
      <Skeleton className="h-8 w-8 rounded-full shrink-0" />
      <div className="flex-1 flex items-center gap-4">
        {Array.from({ length: cols - 1 }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
    </div>
  )
}

export { Skeleton, SkeletonRow }
