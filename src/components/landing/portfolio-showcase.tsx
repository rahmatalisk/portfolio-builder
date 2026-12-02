/**
 * Cards for the portfolios people built here (home page).
 *
 * Each card shows the REAL template of that portfolio (its own photo, colour
 * and light/dark theme), scaled down, with the name and headline under it.
 * Anyone can click a card to open the full page.
 *
 * Only what a card needs is drawn: no sections, and no email or phone number
 * (those stay on the portfolio page itself).
 */
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { TemplateThumb } from "@/components/landing/template-thumb";
import { TEMPLATE_INFO } from "@/lib/portfolio-config";
import type { PortfolioData } from "@/lib/portfolio";
import type { PortfolioContent } from "@/lib/validations";

/** Everything the template needs for its top part, and nothing private. */
function cardContent(portfolio: PortfolioData): PortfolioContent {
  return {
    profile: { ...portfolio.profile, bio: "", email: "", phone: "" },
    skills: portfolio.skills,
    experience: portfolio.experience,
    education: portfolio.education,
    projects: portfolio.projects,
    certificates: portfolio.certificates,
    socials: portfolio.socials,
    sections: [], // no sections: only the header and the top of the page
    template: portfolio.template,
    theme: portfolio.theme,
    accentColor: portfolio.accentColor,
    language: portfolio.language,
  };
}

export function PortfolioShowcase({ portfolios, viewLabel }: { portfolios: PortfolioData[]; viewLabel: string }) {
  return (
    <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
      {portfolios.map((portfolio, i) => (
        <li
          key={portfolio.username}
          className="reveal group relative grid content-start gap-4"
          style={{ "--order": i % 3 } as React.CSSProperties}
        >
          <TemplateThumb
            data={cardContent(portfolio)}
            className="rounded-2xl border bg-card shadow-[0_24px_48px_-32px_rgb(16_36_29/0.5)] transition-all duration-300 group-hover:-translate-y-2 group-hover:border-primary/50 group-hover:shadow-[0_32px_56px_-28px_rgb(16_36_29/0.65)]"
          />

          <div className="grid gap-1">
            <h3 className="font-heading text-lg font-semibold">
              {/* One link per card; the ::after stretches it over the whole card. */}
              <Link href={`/u/${portfolio.username}`} prefetch={false} className="after:absolute after:inset-0 after:rounded-2xl">
                {portfolio.profile.name}
              </Link>
            </h3>
            {portfolio.profile.headline && (
              <p className="line-clamp-2 text-sm text-muted-foreground">{portfolio.profile.headline}</p>
            )}
            <p
              aria-hidden="true"
              className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-primary transition-all group-hover:gap-2"
            >
              {viewLabel} <ArrowUpRightIcon className="size-4" />
              <span className="ml-auto text-xs font-normal text-muted-foreground">{TEMPLATE_INFO[portfolio.template].name}</span>
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
