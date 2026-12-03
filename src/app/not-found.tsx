import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="dash-canvas flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="bg-linear-to-b from-primary/40 to-primary/5 bg-clip-text font-heading text-8xl leading-none font-semibold tracking-tight text-transparent font-stretch-expanded sm:text-9xl">
        404
      </p>
      <div className="grid gap-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight">This page does not exist</h1>
        <p className="max-w-md text-muted-foreground">The link may be wrong, or the portfolio is private or not published yet.</p>
      </div>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-11 px-6 shadow-[0_10px_24px_-12px_color-mix(in_oklab,var(--primary)_80%,transparent)]")}>
        Go to the home page
      </Link>
    </main>
  );
}
