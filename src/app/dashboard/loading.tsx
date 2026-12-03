import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown instantly while a dashboard page loads its data from MongoDB,
 * so clicking a sidebar link always gives feedback.
 */
export default function DashboardLoading() {
  return (
    <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6 sm:gap-8" aria-busy="true" aria-label="Loading">
      <div className="grid gap-3">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-10 w-64 max-w-full" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-44 w-full rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        <Skeleton className="h-20 rounded-2xl sm:h-28" />
        <Skeleton className="h-20 rounded-2xl sm:h-28" />
        <Skeleton className="h-20 rounded-2xl sm:h-28" />
      </div>
    </div>
  );
}
