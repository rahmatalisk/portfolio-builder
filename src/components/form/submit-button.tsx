"use client";

import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/lib/use-hydrated";
import { cn } from "@/lib/utils";

/** A full-width submit button that shows a spinner while `loading`. */
export function SubmitButton({
  loading,
  needsJs = false,
  children,
  className,
  ...props
}: React.ComponentProps<typeof Button> & {
  loading: boolean;
  /** The form is sent by JavaScript: keep the button off until the page is ready (see use-hydrated.ts). */
  needsJs?: boolean;
}) {
  const hydrated = useHydrated();

  return (
    <Button type="submit" size="lg" disabled={loading || (needsJs && !hydrated)} className={cn("h-10 w-full", className)} {...props}>
      {loading && <Loader2Icon className="animate-spin" />}
      {children}
    </Button>
  );
}
