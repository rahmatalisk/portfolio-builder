import { Skeleton } from "@/components/ui/skeleton";

/**
 * Shown instantly while a dashboard page loads its data from MongoDB,
 * so clicking a sidebar link always gives feedback.
 */
export default function DashboardLoading() {
  return (
    <div className="mx-auto grid max-w-3xl gap-8" aria-busy="true" aria-label="Loading">
      <div className="grid gap-3">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="h-40 w-full rounded-2xl" />
      <div className="grid gap-3 sm:grid-cols-3">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </div>
    </div>
  );
}
