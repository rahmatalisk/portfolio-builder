"use client"; // error pages must be Client Components

import { ErrorView } from "@/components/error-view";

/** Dashboard crashes: the sidebar stays, only the page area shows the error. */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />;
}
