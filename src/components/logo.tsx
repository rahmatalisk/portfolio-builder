import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * The app logo: a half-filled circle ("a portfolio is you, half finished
 * until you publish it") next to the name.
 */
export function Logo({ className, href = "/" }: { className?: string; href?: string }) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2 font-heading text-lg font-semibold tracking-tight whitespace-nowrap", className)}
    >
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2.2" />
        <path d="M12 2a10 10 0 0 1 0 20Z" fill="currentColor" />
      </svg>
      <span>Portfolio Builder</span>
    </Link>
  );
}
