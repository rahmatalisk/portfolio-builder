import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { AuthShowcase } from "@/components/auth/auth-showcase";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { TEAM_NAME } from "@/lib/team";

/**
 * Shared layout for /login, /signup, /forgot-password and /reset-password.
 * Left: the form on a card. Right (large screens only): the real templates.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <div className="relative flex min-w-0 flex-col px-5 py-5 sm:px-10 sm:py-6">
        {/* A soft green glow in the corner */}
        <div className="auth-glow pointer-events-none absolute inset-0" aria-hidden="true" />

        <header className="relative flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-1">
            <Link
              href="/"
              className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              <ArrowLeftIcon className="size-4" aria-hidden="true" /> Home
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="relative flex flex-1 items-center justify-center py-8 sm:py-10">
          <div className="rise w-full max-w-md rounded-3xl border bg-card/90 p-6 shadow-[0_40px_80px_-48px_rgb(16_36_29/0.45)] backdrop-blur-sm sm:p-8">
            {children}
          </div>
        </main>

        <p className="relative text-center text-xs text-muted-foreground">
          A project by {TEAM_NAME}, University of South Asia
        </p>
      </div>

      <AuthShowcase />
    </div>
  );
}
