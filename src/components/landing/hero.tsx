/**
 * The top of the home page: a short promise, two buttons, and a small
 * portfolio you can change with a click.
 */
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { LanguageToggle } from "@/components/language-toggle";
import { HeroPreview } from "@/components/landing/hero-preview";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { lang: Lang; t: Dictionary["landing"]; signedIn: boolean };

/** "Build it tonight. Share it tomorrow." → ["Build it tonight.", "Share it tomorrow."] (also splits after the Bangla full stop). */
function sentences(text: string) {
  return text.split(/(?<=[.।!?])\s+/);
}

export function Hero({ lang, t, signedIn }: Props) {
  const [first, ...rest] = sentences(t.heroTitle);

  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="lp-glow absolute inset-0 -z-10" />
      <div aria-hidden="true" className="lp-dots absolute inset-0 -z-10" />

      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 pt-8 pb-16 sm:pt-12 sm:pb-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-20 lg:pb-28">
        <div className="grid justify-items-start gap-5 sm:gap-6">
          <LanguageToggle lang={lang} className="rise [--delay:650ms] sm:hidden" />

          <p className="rise inline-flex items-center gap-2.5 rounded-full border bg-card/80 py-1 pr-3.5 pl-2.5 text-sm text-muted-foreground shadow-xs [--delay:680ms]">
            <span className="relative flex size-2 rounded-full bg-signal">
              <span className="lp-pulse absolute inset-0 rounded-full" aria-hidden="true" />
            </span>
            {t.heroBadge}
          </p>

          {/* Bangla letters have marks above and below, so they need more line height. */}
          <h1
            className={cn(
              "rise font-semibold tracking-tight text-balance font-stretch-semi-expanded [--delay:720ms]",
              // Bangla letters look bigger, so they get a slightly smaller size.
              lang === "bn"
                ? "text-[clamp(1.75rem,2vw+1.2rem,2.875rem)] leading-[1.3]"
                : "text-[clamp(1.875rem,2.4vw+1.3rem,3.375rem)] leading-[1.08]",
            )}
          >
            {first}
            {rest.length > 0 && <span className="text-primary"> {rest.join(" ")}</span>}
          </h1>

          <p className="rise max-w-[34rem] text-base leading-relaxed text-muted-foreground [--delay:820ms] sm:text-lg">{t.heroBody}</p>

          <div className="rise flex flex-wrap gap-3 [--delay:920ms]">
            <Link
              href={signedIn ? "/dashboard" : "/signup"}
              className={cn(buttonVariants({ size: "lg" }), "group h-11 gap-2 px-5 text-sm shadow-[0_12px_24px_-12px_var(--primary)] sm:h-12 sm:px-6 sm:text-base")}
            >
              {signedIn ? t.dashboard : t.heroCta}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            {!signedIn && (
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 bg-card px-5 text-sm sm:h-12 sm:px-6 sm:text-base")}
              >
                {t.login}
              </Link>
            )}
          </div>

          <ul className="rise flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground [--delay:1000ms]">
            {t.heroPoints.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <span className="flex size-4.5 items-center justify-center rounded-full bg-primary/12 text-primary" aria-hidden="true">
                  <CheckIcon className="size-3" strokeWidth={3} />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="rise min-w-0 [--delay:850ms]">
          <HeroPreview
            labels={{ template: t.previewTemplate, accent: t.previewAccent, published: t.previewPublished, views: t.previewViews }}
          />
        </div>
      </div>
    </section>
  );
}
