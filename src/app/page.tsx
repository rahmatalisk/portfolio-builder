/**
 * The home page. Each section is its own component in components/landing;
 * this file only decides the order and fetches the few things they need.
 */
import { ClosingCta } from "@/components/landing/closing-cta";
import { Faq } from "@/components/landing/faq";
import { Features } from "@/components/landing/features";
import { Hero } from "@/components/landing/hero";
import { PortfolioShowcase } from "@/components/landing/portfolio-showcase";
import { SectionHeading } from "@/components/landing/section-heading";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { Splash } from "@/components/landing/splash";
import { Stats } from "@/components/landing/stats";
import { Steps } from "@/components/landing/steps";
import { TeamSection } from "@/components/landing/team-section";
import { TemplatesSection } from "@/components/landing/templates-section";
import { getDictionary } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { getShowcasePortfolios } from "@/lib/showcase";
import { getSession } from "@/lib/session";
import { getTeam } from "@/lib/team-profiles";

export default async function HomePage() {
  const [session, lang, portfolios, team] = await Promise.all([getSession(), getLang(), getShowcasePortfolios(), getTeam()]);
  const t = getDictionary(lang).landing;
  const signedIn = Boolean(session);
  const isAdmin = session?.user.role === "admin"; // only admins get the "Add / edit team" button
  const ctaHref = signedIn ? "/dashboard" : "/signup";
  const hasPortfolios = portfolios.length > 0;

  return (
    <div id="top" className="flex min-h-dvh flex-col">
      <Splash />

      {/* Keyboard users can jump past the header straight to the content. */}
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.skip}
      </a>

      <SiteHeader lang={lang} t={t} signedIn={signedIn} hasPortfolios={hasPortfolios} />

      <main id="main" className="flex-1">
        <Hero lang={lang} t={t} signedIn={signedIn} />
        <Stats stats={t.stats} />
        <Steps t={t} lang={lang} />
        <TemplatesSection t={t} lang={lang} ctaHref={ctaHref} />

        {/* Portfolios people built here (hidden until someone has published one) */}
        {hasPortfolios && (
          <section id="portfolios" className="border-b bg-muted/50">
            <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
              <SectionHeading eyebrow={t.eyebrow.portfolios} title={t.portfoliosTitle} body={t.portfoliosBody} lang={lang} className="mb-12" />
              <PortfolioShowcase
                portfolios={portfolios}
                viewLabel={t.portfoliosView}
                invite={{ title: t.portfoliosYours, body: t.portfoliosYoursBody, label: signedIn ? t.dashboard : t.heroCta, href: ctaHref }}
              />
            </div>
          </section>
        )}

        <Features t={t} lang={lang} />
        <Faq t={t} lang={lang} ctaHref={ctaHref} ctaLabel={signedIn ? t.dashboard : t.heroCta} />
        <TeamSection t={t} lang={lang} members={team} isAdmin={isAdmin} />
        <ClosingCta t={t} signedIn={signedIn} />
      </main>

      <SiteFooter t={t} signedIn={signedIn} hasPortfolios={hasPortfolios} />
    </div>
  );
}
