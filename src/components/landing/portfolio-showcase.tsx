/**
 * Cards for the portfolios people built here (home page).
 *
 * Each card shows the REAL template of that portfolio (its own photo, colour
 * and light/dark theme), scaled down, with the name and headline under it.
 * Anyone can click a card to open the full page. The last card invites the
 * visitor to build theirs.
 *
 * Only what a card needs is drawn: no sections, and no email or phone number
 * (those stay on the portfolio page itself).
 */
import Link from "next/link";
import { ArrowUpRightIcon, PlusIcon } from "lucide-react";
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

type Props = {
  portfolios: PortfolioData[];
  viewLabel: string;
  /** The last card: "your portfolio could be next". */
  invite: { title: string; body: string; label: string; href: string };
};

export function PortfolioShowcase({ portfolios, viewLabel, invite }: Props) {
  // Flex (not grid) so a short row, such as a single portfolio, stays centred.
  const card = "w-full sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]";

  return (
    <>
      <ul className="flex flex-wrap justify-center gap-6">
        {portfolios.map((portfolio, i) => (
          <li
            key={portfolio.username}
            className={`reveal group relative grid content-start gap-4 rounded-2xl border bg-card p-3 transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/50 hover:shadow-[0_32px_56px_-32px_rgb(16_36_29/0.55)] ${card}`}
            style={{ "--order": i % 3 } as React.CSSProperties}
          >
            <TemplateThumb data={cardContent(portfolio)} className="rounded-xl border" />

            <div className="grid gap-1 px-1.5 pb-1.5">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 font-heading text-lg font-semibold">
                  {/* One link per card; the ::after stretches it over the whole card. */}
                  <Link href={`/u/${portfolio.username}`} prefetch={false} className="after:absolute after:inset-0 after:rounded-2xl">
                    {portfolio.profile.name}
                  </Link>
                </h3>
                <span className="mt-0.5 shrink-0 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
                  {TEMPLATE_INFO[portfolio.template].name}
                </span>
              </div>
              {portfolio.profile.headline && <p className="line-clamp-2 text-sm text-muted-foreground">{portfolio.profile.headline}</p>}
              <p
                aria-hidden="true"
                className="mt-1.5 inline-flex items-center gap-1 text-sm font-medium text-primary transition-all group-hover:gap-2"
              >
                {viewLabel} <ArrowUpRightIcon className="size-4" />
              </p>
            </div>
          </li>
        ))}
      </ul>

      {/* Under the cards, whatever their number: an invitation to be the next one. */}
      <div className="reveal group relative mt-6 flex flex-col items-center gap-4 rounded-2xl border-2 border-dashed bg-background/60 p-6 text-center transition-all duration-300 hover:border-primary/60 hover:bg-card sm:flex-row sm:text-left">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform duration-300 group-hover:rotate-90">
          <PlusIcon className="size-6" aria-hidden="true" />
        </span>
        <div className="grid min-w-0 gap-1">
          <h3 className="font-heading text-lg font-semibold">
            <Link href={invite.href} className="after:absolute after:inset-0 after:rounded-2xl">
              {invite.title}
            </Link>
          </h3>
          <p className="text-sm text-muted-foreground">{invite.body}</p>
        </div>
        <p
          aria-hidden="true"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary transition-all group-hover:gap-2 sm:ml-auto"
        >
          {invite.label} <ArrowUpRightIcon className="size-4" />
        </p>
      </div>
    </>
  );
}
