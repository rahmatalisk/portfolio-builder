"use client"; // error pages must be Client Components

import { ErrorView } from "@/components/error-view";

/** Catches crashes on any page. */
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="px-6">
      <ErrorView error={error} retry={retry} />
    </main>
  );
}
