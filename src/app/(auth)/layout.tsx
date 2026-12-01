import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * Shared layout for /login, /signup, /forgot-password and /reset-password.
 * Left: the form. Right (large screens only): what the user is building.
 */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <header className="flex items-center justify-between">
          <Logo />
          <ThemeToggle />
        </header>
        <main className="flex flex-1 items-center justify-center py-12">
          <div className="rise w-full max-w-sm">{children}</div>
        </main>
      </div>

      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-12 text-primary-foreground lg:flex dark:bg-card dark:text-card-foreground">
        <p className="max-w-xs text-sm leading-relaxed opacity-80">
          One page for your projects, skills and story. In English or বাংলা.
        </p>

        <div className="rise [--delay:150ms]">
          <p className="font-heading text-[clamp(2.25rem,4.2vw,4rem)] leading-[1.05] font-semibold tracking-tight font-stretch-expanded">
            /u/
            <br />
            <span className="whitespace-nowrap">rahmat-ali</span>
          </p>
          <p className="mt-6 max-w-sm leading-relaxed opacity-80">
            <span className="whitespace-nowrap">Rahmat Ali&apos;s</span> portfolio link. Yours will look the same: put it on your CV, your LinkedIn profile and your
            GitHub README.
          </p>
          {/* Example profile card */}
          <div className="mt-8 flex max-w-sm items-center gap-4 rounded-2xl bg-current/10 p-4">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-foreground font-heading font-semibold text-primary dark:bg-primary dark:text-primary-foreground">
              RA
            </span>
            <div className="text-sm leading-snug">
              <p className="font-semibold">Rahmat Ali</p>
              <p className="opacity-80">BSc in CSE, University of South Asia</p>
            </div>
          </div>
        </div>

        <dl className="grid grid-cols-3 gap-6 border-t border-current/20 pt-6 text-sm">
          <div>
            <dt className="opacity-70">Templates</dt>
            <dd className="mt-1 font-heading text-2xl font-semibold">3</dd>
          </div>
          <div>
            <dt className="opacity-70">AI help</dt>
            <dd className="mt-1 font-heading text-2xl font-semibold">20 / day</dd>
          </div>
          <div>
            <dt className="opacity-70">Cost</dt>
            <dd className="mt-1 font-heading text-2xl font-semibold">Free</dd>
          </div>
        </dl>
      </aside>
    </div>
  );
}
