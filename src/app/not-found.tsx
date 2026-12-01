import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-heading text-8xl font-semibold tracking-tight text-primary/25 font-stretch-expanded">404</p>
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">This page does not exist</h1>
        <p className="text-muted-foreground">The link may be wrong, or the portfolio is private or not published yet.</p>
      </div>
      <Link href="/" className={cn(buttonVariants({ size: "lg" }), "h-10 px-5")}>
        Go to the home page
      </Link>
    </main>
  );
}
