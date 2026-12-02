/**
 * The three REAL templates, drawn with the demo portfolio (lib/sample-portfolio.ts)
 * and shrunk with a CSS transform (see template-thumb.tsx). Nothing here is a
 * screenshot, so the pictures always match the templates people really get.
 *
 * This is a dark band so the pictures stand out; `TemplateStage` (client) picks
 * which one is visible.
 */
import { SectionHeading } from "@/components/landing/section-heading";
import { TemplateStage } from "@/components/landing/template-stage";
import { TemplateThumb } from "@/components/landing/template-thumb";
import { TEMPLATE_INFO, type TemplateId } from "@/lib/portfolio-config";
import { SAMPLE_PORTFOLIO } from "@/lib/sample-portfolio";
import type { Dictionary, Lang } from "@/lib/i18n";

const CARDS: { template: TemplateId; theme: "light" | "dark"; accent: string }[] = [
  { template: "minimal", theme: "light", accent: "#1E5A44" },
  { template: "modern", theme: "light", accent: "#4338CA" },
  { template: "creative", theme: "dark", accent: "#C8363B" },
];

type Props = { t: Dictionary["landing"]; lang: Lang; ctaHref: string };

export function TemplatesSection({ t, lang, ctaHref }: Props) {
  const items = CARDS.map(({ template, theme, accent }) => ({
    id: template,
    name: TEMPLATE_INFO[template].name,
    description: TEMPLATE_INFO[template].description,
    accent,
    // The sample page is the same in all three; only the look changes.
    preview: <TemplateThumb data={{ ...SAMPLE_PORTFOLIO, template, theme, accentColor: accent }} className="rounded-none" />,
  }));

  return (
    <section id="templates" className="relative isolate overflow-hidden bg-ink text-ink-foreground">
      <div aria-hidden="true" className="lp-ink-glow absolute inset-0 -z-10" />
      <div aria-hidden="true" className="lp-ink-dots absolute inset-0 -z-10" />

      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <SectionHeading eyebrow={t.eyebrow.templates} title={t.templatesTitle} body={t.templatesBody} lang={lang} tone="ink" className="mb-12" />
        <div className="reveal" style={{ "--order": 1 } as React.CSSProperties}>
          <TemplateStage items={items} label={t.templatesPick} points={t.templatesPoints} action={{ href: ctaHref, label: t.templatesUse }} />
        </div>
      </div>
    </section>
  );
}
