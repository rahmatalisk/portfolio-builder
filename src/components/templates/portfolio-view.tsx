/**
 * Shows a portfolio with the template its owner picked.
 * Used by the public page AND by the live preview in the editor.
 *
 * Every template draws its own header and footer, so what you see in the
 * editor preview is the whole website.
 */
import { portfolioThemeStyle } from "@/lib/portfolio-theme";
import { cn } from "@/lib/utils";
import { CreativeTemplate } from "./creative";
import { MinimalTemplate } from "./minimal";
import { ModernTemplate } from "./modern";
import type { TemplateProps } from "./shared";

const TEMPLATE_COMPONENTS = {
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  creative: CreativeTemplate,
};

export function PortfolioView({ className, ...props }: TemplateProps & { className?: string }) {
  const Template = TEMPLATE_COMPONENTS[props.data.template];

  return (
    // `@container` makes this element the size reference for `@3xl:` classes.
    // `lang` tells browsers and screen readers which language the titles use.
    // `data-pf-root` is where the header links look for their sections.
    <div
      lang={props.data.language}
      data-pf-root=""
      className={cn("@container flex min-h-full flex-col bg-pf-bg font-sans text-pf-fg", className)}
      style={portfolioThemeStyle(props.data.theme, props.data.accentColor)}
    >
      <Template {...props} />
    </div>
  );
}
