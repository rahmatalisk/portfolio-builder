/**
 * The last push: a dark panel with the address people are about to claim,
 * typed like in a browser bar, and the same two buttons as the hero.
 */
import Link from "next/link";
import { ArrowRightIcon, CheckIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ClosingCta({ t, signedIn }: { t: Dictionary["landing"]; signedIn: boolean }) {
  // "/u/yourname" → dim "/u/" and bright "yourname"
  const cut = t.ctaTitle.lastIndexOf("/") + 1;
  const [prefix, name] = [t.ctaTitle.slice(0, cut), t.ctaTitle.slice(cut)];

  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
      <div className="reveal relative isolate overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-ink-foreground sm:px-12 sm:py-20">
        <div aria-hidden="true" className="lp-ink-glow absolute inset-0 -z-10" />
        <div aria-hidden="true" className="lp-ink-dots absolute inset-0 -z-10" />

        <div className="mx-auto grid max-w-2xl justify-items-center gap-6">
          <p className="inline-flex items-center rounded-full border border-white/15 bg-white/5 px-5 py-3 font-heading text-2xl leading-none font-semibold font-stretch-expanded sm:px-7 sm:py-4 sm:text-4xl">
            <span className="text-ink-foreground/45">{prefix}</span>
            <span className="text-white">{name}</span>
            <span aria-hidden="true" className="lp-caret ml-1 inline-block h-[1em] w-[3px] rounded-full bg-mint" />
          </p>
          <p className="max-w-lg text-base leading-relaxed text-ink-foreground/75 sm:text-lg">{t.ctaBody}</p>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href={signedIn ? "/dashboard" : "/signup"}
              className={cn(buttonVariants({ size: "lg" }), "group h-11 gap-2 bg-mint px-5 text-sm text-[#0c1713] hover:bg-mint/90 sm:h-12 sm:px-6 sm:text-base")}
            >
              {signedIn ? t.dashboard : t.heroCta}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
            {!signedIn && (
              <Link
                href="/login"
                className={cn(
                  buttonVariants({ variant: "outline", size: "lg" }),
                  "h-11 border-white/20 bg-white/5 px-5 text-sm text-white hover:bg-white/10 hover:text-white sm:h-12 sm:px-6 sm:text-base",
                )}
              >
                {t.login}
              </Link>
            )}
          </div>

          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-ink-foreground/70">
            {t.heroPoints.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <CheckIcon className="size-4 text-mint" strokeWidth={3} aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
