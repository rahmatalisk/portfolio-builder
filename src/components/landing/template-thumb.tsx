/**
 * A small picture of the REAL template: the top of the page, drawn 1024px wide
 * (768px tall) and shrunk to the width of its box.
 *
 * `tan(atan2(a, b))` is a CSS way to divide two lengths: 100cqw (the width of
 * this box) / 1024px. The content is only a picture, so it is `inert` and hidden
 * from screen readers; the footer and the details panel are left out.
 */
import { PortfolioView } from "@/components/templates/portfolio-view";
import { cn } from "@/lib/utils";
import type { PortfolioContent } from "@/lib/validations";

export function TemplateThumb({ data, className }: { data: PortfolioContent; className?: string }) {
  return (
    <div className={cn("@container relative aspect-[4/3] overflow-hidden", className)} aria-hidden="true" inert>
      <div
        className="absolute top-0 left-0 flex h-[768px] w-[1024px] origin-top-left flex-col overflow-hidden [&_aside]:hidden [&_footer]:hidden"
        style={{ scale: "tan(atan2(100cqw, 1024px))" }}
      >
        <PortfolioView data={data} testimonials={[]} posts={[]} />
      </div>
    </div>
  );
}
