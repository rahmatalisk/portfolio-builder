/**
 * Frame for the public blog pages: the portfolio's own colours and language,
 * a link back to the portfolio, and a narrow reading column.
 */
import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";
import { portfolioThemeStyle } from "@/lib/portfolio-theme";
import type { PortfolioData } from "@/lib/portfolio";
import { templateText } from "./shared";

export function BlogShell({ portfolio, children }: { portfolio: PortfolioData; children: React.ReactNode }) {
  const t = templateText(portfolio).portfolio;

  return (
    <div
      lang={portfolio.language}
      className="min-h-dvh bg-pf-bg text-pf-fg"
      style={portfolioThemeStyle(portfolio.theme, portfolio.accentColor)}
    >
      <header className="border-b border-pf-border">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-4 px-6 py-5">
          <Link href={`/u/${portfolio.username}`} className="inline-flex items-center gap-2 text-sm text-pf-muted hover:text-pf-fg">
            <ArrowLeftIcon className="size-4" /> {t.backToPortfolio}
          </Link>
          <Link href={`/u/${portfolio.username}`} className="font-heading font-semibold">
            {portfolio.profile.name}
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-6 py-12">{children}</main>
    </div>
  );
}
