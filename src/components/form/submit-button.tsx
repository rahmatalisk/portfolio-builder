import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** A full-width submit button that shows a spinner while `loading`. */
export function SubmitButton({
  loading,
  children,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { loading: boolean }) {
  return (
    <Button type="submit" size="lg" disabled={loading} className={cn("h-10 w-full", className)} {...props}>
      {loading && <Loader2Icon className="animate-spin" />}
      {children}
    </Button>
  );
}
