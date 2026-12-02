/**
 * PUBLIC portfolio page: /u/[username]
 *
 * Who can see it?
 *  - Everyone: when it is published AND not private.
 *  - Only the owner: drafts and private portfolios (with a banner on top).
 *  - Anyone else gets a 404 page, so nobody can tell a draft exists.
 *
 * SEO: generateMetadata() writes the <title>/<meta> tags, the share image
 * comes from opengraph-image.tsx next to this file, and a JSON-LD block
 * tells Google this page is about a person.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EyeOffIcon } from "lucide-react";
import { AnalyticsTracker } from "@/components/templates/analytics-tracker";
import { PortfolioView } from "@/components/templates/portfolio-view";
import { getApprovedTestimonials, getPublishedPosts } from "@/lib/content";
import type { PortfolioData } from "@/lib/portfolio";
import { getVisiblePortfolio } from "@/lib/public-portfolio";

/** SEO tags for search engines and link previews. */
export async function generateMetadata({ params }: PageProps<"/u/[username]">): Promise<Metadata> {
  const { username } = await params;
  const visible = await getVisiblePortfolio(username);

  if (!visible?.isPublic) {
    return { title: "Portfolio not found", robots: { index: false, follow: false } };
  }
  const { portfolio } = visible;

  const { name, headline, bio } = portfolio.profile;
  const title = headline ? `${name} – ${headline}` : name;
  const description = (bio || headline || `Portfolio of ${name}`).slice(0, 160);

  return {
    title: { absolute: title }, // no "· Portfolio Builder" suffix on personal pages
    description,
    alternates: { canonical: `/u/${portfolio.username}` },
    openGraph: { type: "profile", title, description, url: `/u/${portfolio.username}` },
    twitter: { card: "summary_large_image", title, description },
  };
}

/**
 * Structured data (schema.org "Person") so search engines understand the page.
 * `<` is escaped so text inside can never close the <script> tag.
 */
function PersonJsonLd({ portfolio }: { portfolio: PortfolioData }) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const data = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: portfolio.profile.name,
    jobTitle: portfolio.profile.headline || undefined,
    description: portfolio.profile.bio || undefined,
    image: portfolio.profile.avatarUrl || undefined,
    url: `${appUrl}/u/${portfolio.username}`,
    sameAs: Object.values(portfolio.socials).filter(Boolean),
    knowsAbout: portfolio.skills.length ? portfolio.skills : undefined,
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export default async function PublicPortfolioPage({ params }: PageProps<"/u/[username]">) {
  const { username } = await params;
  // Checks published / private / owner / banned in one place.
  const visible = await getVisiblePortfolio(username);
  if (!visible) notFound();

  const { portfolio, isPublic } = visible;
  const [testimonials, posts] = await Promise.all([
    getApprovedTestimonials(portfolio.userId),
    getPublishedPosts(portfolio.userId, 3),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      {isPublic ? (
        <>
          <PersonJsonLd portfolio={portfolio} />
          <AnalyticsTracker username={portfolio.username} />
        </>
      ) : (
        // Not sticky: the portfolio's own header sticks to the top of the screen.
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-primary px-4 py-2.5 text-center text-sm text-primary-foreground">
          <EyeOffIcon className="size-4" />
          <span>
            Only you can see this page.{" "}
            {portfolio.isPrivate ? "It is set to private." : "It is still a draft."}
          </span>
          <Link href={portfolio.isPrivate ? "/dashboard/settings" : "/dashboard/editor"} className="font-medium underline underline-offset-4">
            {portfolio.isPrivate ? "Change in settings" : "Publish it in the editor"}
          </Link>
        </div>
      )}

      <PortfolioView
        data={portfolio}
        testimonials={testimonials}
        posts={posts}
        username={isPublic ? portfolio.username : undefined}
        // "pf-motion": sections slide in while scrolling (globals.css).
        className="pf-motion flex-1"
      />
    </div>
  );
}
