/**
 * The three templates, as three cards in a row, each with a little wireframe of that
 * template (template-wires.tsx): grey shapes and one touch of its accent colour, no
 * text that could look like dummy content. Same style as the "How it works" cards.
 *
 * This is a dark band, like the closing panel and the footer, so the light cards stand out.
 */
import Link from "next/link";
import { ArrowRightIcon, PaletteIcon, RepeatIcon, SunMoonIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { TemplateWire } from "@/components/landing/template-wires";
import { buttonVariants } from "@/components/ui/button";
import { TEMPLATES, type TemplateId } from "@/lib/portfolio-config";
import type { Dictionary, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

// Each wireframe is drawn in its own accent colour: the same three colours as the portfolio presets.
const ACCENTS: Record<TemplateId, string> = { minimal: "#1E5A44", modern: "#4338CA", creative: "#C8363B" };
const POINT_ICONS = [SunMoonIcon, PaletteIcon, RepeatIcon];

type Props = { t: Dictionary["landing"]; lang: Lang; ctaHref: string };

export function TemplatesSection({ t, lang, ctaHref }: Props) {
  return (
    <section id="templates" className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <div aria-hidden="true" className="lp-ink-glow absolute inset-0 -z-10" />
      <div aria-hidden="true" className="lp-ink-dots absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <SectionHeading eyebrow={t.eyebrow.templates} title={t.templatesTitle} body={t.templatesBody} lang={lang} tone="ink" />

        <ul className="mt-12 grid gap-5 md:grid-cols-3 md:gap-8">
          {TEMPLATES.map((template, i) => {
            const card = t.templateCards[i];
            return (
              <li
                key={template}
                className="reveal group relative grid grid-rows-[auto_1fr_auto] gap-5 rounded-2xl border bg-card p-5 text-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_28px_48px_-28px_rgb(0_0_0/0.7)]"
                style={{ "--order": i } as React.CSSProperties}
              >
                <TemplateWire template={template} accent={ACCENTS[template]} />

                <div className="grid content-start gap-2">
                  <p className="flex items-center gap-3 text-lg font-semibold">
                    <span className="size-3 shrink-0 rounded-full" style={{ background: ACCENTS[template], boxShadow: `0 0 0 4px color-mix(in oklab, ${ACCENTS[template]} 22%, transparent)` }} aria-hidden="true" />
                    {card.name}
                  </p>
                  <p className="leading-relaxed text-muted-foreground">{card.detail}</p>
                </div>

                <Link href={ctaHref} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 w-full justify-between px-4 transition-colors group-hover:border-primary/40")}>
                  {t.templatesUse}
                  <ArrowRightIcon className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>

        {/* What every template can do */}
        <ul className="reveal mt-10 flex flex-wrap gap-2.5" style={{ "--order": 3 } as React.CSSProperties}>
          {t.templatesPoints.map((point, i) => {
            const Icon = POINT_ICONS[i];
            return (
              <li key={point} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-ink-foreground/85">
                <Icon className="size-4 text-mint" aria-hidden="true" />
                {point}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
