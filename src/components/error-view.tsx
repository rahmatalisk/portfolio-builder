"use client";

import { useEffect } from "react";
import Link from "next/link";
import { TriangleAlertIcon } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Shown when a page crashes (for example, the database is unreachable).
 * Server errors arrive with a short `digest` id instead of details, so no
 * secrets leak; the same id is in the server logs (Vercel → Logs).
 */
export function ErrorView({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;

  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-4 px-2 py-16 text-center sm:py-24">
      <div className="flex size-14 items-center justify-center rounded-2xl border border-destructive/25 bg-linear-to-br from-destructive/15 to-destructive/5 text-destructive">
        <TriangleAlertIcon className="size-6" aria-hidden="true" />
      </div>
      <h1 className="font-heading text-2xl font-semibold tracking-tight">This page could not load</h1>
      <p className="text-muted-foreground">
        Something went wrong on our side, often a slow database connection. Try again in a moment.
      </p>
      {digest && <p className="rounded-md bg-muted px-2 py-1 font-mono text-xs text-muted-foreground">Error id: {digest}</p>}
      <div className="flex flex-wrap justify-center gap-2">
        <Button className="h-10 px-5" onClick={() => retry()}>
          Try again
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }), "h-10 px-5")}>
          Home page
        </Link>
      </div>
    </div>
  );
}
