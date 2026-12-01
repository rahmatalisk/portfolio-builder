/**
 * The three REAL templates, rendered with the demo portfolio and shrunk
 * with a CSS transform (1024px wide → 320px thumbnails). Nothing is a
 * screenshot, so the gallery always matches the actual templates.
 */
import { PortfolioView } from "@/components/templates/portfolio-view";
import { TEMPLATE_INFO, type TemplateId } from "@/lib/portfolio-config";
import { SAMPLE_PORTFOLIO } from "@/lib/sample-portfolio";

const CARDS: { template: TemplateId; theme: "light" | "dark"; accent: string }[] = [
  { template: "minimal", theme: "light", accent: "#1E5A44" },
  { template: "modern", theme: "light", accent: "#4338CA" },
  { template: "creative", theme: "dark", accent: "#C8363B" },
];

const FULL_WIDTH = 1024;
const THUMB_WIDTH = 320;
const SCALE = THUMB_WIDTH / FULL_WIDTH; // 0.3125

export function TemplateGallery() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,320px)] justify-center gap-8">
      {CARDS.map(({ template, theme, accent }) => (
        <li key={template} className="grid gap-4">
          {/* `inert` + aria-hidden: the mini page is only a picture, not clickable. */}
          <div
            className="relative h-[240px] w-[320px] overflow-hidden rounded-2xl border bg-card shadow-[0_24px_48px_-32px_rgb(16_36_29/0.5)]"
            aria-hidden="true"
            inert
          >
            <div style={{ width: FULL_WIDTH, transform: `scale(${SCALE})`, transformOrigin: "top left" }}>
              <PortfolioView
                data={{ ...SAMPLE_PORTFOLIO, template, theme, accentColor: accent }}
                testimonials={[]}
                posts={[]}
              />
            </div>
          </div>
          <div>
            <p className="font-heading text-xl font-semibold">{TEMPLATE_INFO[template].name}</p>
            <p className="text-sm text-muted-foreground">{TEMPLATE_INFO[template].description}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
