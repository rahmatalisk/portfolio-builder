/**
 * Shows a portfolio with the template its owner picked.
 * Used by the public page AND by the live preview in the editor.
 */
import Link from "next/link";
import { portfolioThemeStyle } from "@/lib/portfolio-theme";
import { cn } from "@/lib/utils";
import { CreativeTemplate } from "./creative";
import { MinimalTemplate } from "./minimal";
import { ModernTemplate } from "./modern";
import { templateText, type TemplateProps } from "./shared";

const TEMPLATE_COMPONENTS = {
  minimal: MinimalTemplate,
  modern: ModernTemplate,
  creative: CreativeTemplate,
};

export function PortfolioView({
  className,
  showFooter = false,
  ...props
}: TemplateProps & { className?: string; showFooter?: boolean }) {
  const Template = TEMPLATE_COMPONENTS[props.data.template];
  const t = templateText(props.data).portfolio;

  return (
    // `@container` makes this element the size reference for `@3xl:` classes.
    // `lang` tells browsers and screen readers which language the titles use.
    <div
      lang={props.data.language}
      className={cn("@container flex min-h-full flex-col bg-pf-bg font-sans text-pf-fg", className)}
      style={portfolioThemeStyle(props.data.theme, props.data.accentColor)}
    >
      <div className="flex-1">
        <Template {...props} />
      </div>
      {showFooter && (
        <footer className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6 py-8 text-sm text-pf-muted">
          {props.username && (
            // A normal link: the browser downloads the PDF from our API route.
            <a href={`/api/resume/${props.username}`} className="font-medium text-pf-fg underline-offset-4 hover:underline">
              {t.downloadResume}
            </a>
          )}
          <span>
            {t.madeWith}{" "}
            <Link href="/" className="font-medium text-pf-fg underline-offset-4 hover:underline">
              Portfolio Builder
            </Link>
          </span>
        </footer>
      )}
    </div>
  );
}
