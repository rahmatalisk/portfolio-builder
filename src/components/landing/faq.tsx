/**
 * Questions and answers. Native <details>, so it works without JavaScript.
 * On wide screens the heading stays in view while you read the answers.
 */
import Link from "next/link";
import { ArrowRightIcon, PlusIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { t: Dictionary["landing"]; lang: Lang; ctaHref: string; ctaLabel: string };

export function Faq({ t, lang, ctaHref, ctaLabel }: Props) {
  return (
    <section id="faq" className="border-y bg-muted/50">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-6 py-20 sm:py-24 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        <div className="grid content-start gap-8 lg:sticky lg:top-28 lg:self-start">
          <SectionHeading eyebrow={t.eyebrow.faq} title={t.faqTitle} body={t.faqBody} lang={lang} />

          <div className="reveal grid gap-3 rounded-2xl border bg-card p-5">
            <p className="font-heading text-lg font-semibold">{t.faqMoreTitle}</p>
            <p className="text-sm leading-relaxed text-muted-foreground">{t.faqMoreBody}</p>
            <Link href={ctaHref} className={cn(buttonVariants(), "group mt-1 h-10 w-fit gap-2 px-4")}>
              {ctaLabel}
              <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid content-start gap-3">
          {t.faq.map((item, i) => (
            <details
              key={item.q}
              className="reveal group rounded-2xl border bg-card px-5 transition-colors open:border-primary/40 open:shadow-[0_20px_36px_-28px_rgb(16_36_29/0.5)] [&_summary::-webkit-details-marker]:hidden"
              style={{ "--order": i } as React.CSSProperties}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4.5 text-base font-medium sm:text-lg">
                {item.q}
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-all duration-300 group-open:rotate-45 group-open:bg-primary group-open:text-primary-foreground">
                  <PlusIcon className="size-4" aria-hidden="true" />
                </span>
              </summary>
              <p className="pb-5 leading-relaxed text-muted-foreground duration-300 animate-in fade-in slide-in-from-top-2">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
