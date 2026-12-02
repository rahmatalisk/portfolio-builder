import Link from "next/link";
import { CheckIcon, ChevronDownIcon, PencilRulerIcon, Share2Icon, TrendingUpIcon } from "lucide-react";
import { Logo } from "@/components/logo";
import { LanguageToggle } from "@/components/language-toggle";
import { ThemeToggle } from "@/components/theme-toggle";
import { HeroPreview } from "@/components/landing/hero-preview";
import { PortfolioShowcase } from "@/components/landing/portfolio-showcase";
import { TeamGrid } from "@/components/landing/team-grid";
import { TemplateGallery } from "@/components/landing/template-gallery";
import { Splash } from "@/components/landing/splash";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { getShowcasePortfolios } from "@/lib/showcase";
import { getSession } from "@/lib/session";
import { TEAM } from "@/lib/team";
import { cn } from "@/lib/utils";

// One icon per feature group (Build / Share / Grow).
const GROUP_ICONS = [PencilRulerIcon, Share2Icon, TrendingUpIcon];

export default async function HomePage() {
  const [session, lang, portfolios] = await Promise.all([getSession(), getLang(), getShowcasePortfolios()]);
  const t = getDictionary(lang).landing;
  const ctaHref = session ? "/dashboard" : "/signup";

  return (
    <div className="flex min-h-dvh flex-col">
      <Splash />

      {/* Keyboard users can jump past the header straight to the content. */}
      <a
        href="#main"
        className="sr-only z-50 rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        {t.skip}
      </a>

      {/* ---------- Sticky header ---------- */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
          <Logo />
          <nav aria-label="Sections" className="hidden items-center gap-6 text-sm text-muted-foreground lg:flex">
            <a href="#templates" className="nav-link hover:text-foreground">{t.navTemplates}</a>
            {portfolios.length > 0 && (
              <a href="#portfolios" className="nav-link hover:text-foreground">{t.navPortfolios}</a>
            )}
            <a href="#features" className="nav-link hover:text-foreground">{t.navFeatures}</a>
            <a href="#faq" className="nav-link hover:text-foreground">{t.navFaq}</a>
            <a href="#team" className="nav-link hover:text-foreground">{t.navTeam}</a>
          </nav>
          <div className="flex items-center gap-1 sm:gap-2">
            <LanguageToggle lang={lang} className="hidden sm:inline-flex" />
            <ThemeToggle />
            {session ? (
              <Link href="/dashboard" className={cn(buttonVariants(), "h-9 px-4")}>
                {t.dashboard}
              </Link>
            ) : (
              <>
                <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }), "h-9 px-3")}>
                  {t.login}
                </Link>
                {/* On phones the hero button below is enough. */}
                <Link href="/signup" className={cn(buttonVariants(), "hidden h-9 px-4 sm:inline-flex")}>
                  {t.create}
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main id="main" className="flex-1">
        {/* ---------- Hero ---------- */}
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-6 pt-8 pb-14 sm:gap-12 sm:pt-12 sm:pb-20 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:pt-20">
          <div className="grid gap-4 sm:gap-6">
            <LanguageToggle lang={lang} className="rise w-fit [--delay:650ms] sm:hidden" />
            {/* Bangla letters have marks above and below, so they need more line height. */}
            <h1
              className={cn(
                "rise font-semibold tracking-tight text-balance font-stretch-semi-expanded [--delay:720ms]",
                // Bangla letters look bigger, so they get a slightly smaller size.
                lang === "bn"
                  ? "text-[clamp(1.625rem,1.8vw+1.2rem,2.625rem)] leading-[1.3]"
                  : "text-[clamp(1.75rem,2.1vw+1.3rem,3rem)] leading-[1.1]",
              )}
            >
              {t.heroTitle}
            </h1>
            <p className="rise max-w-[34rem] text-base leading-relaxed text-muted-foreground [--delay:820ms] sm:text-lg">{t.heroBody}</p>
            <div className="rise flex flex-wrap gap-3 [--delay:920ms]">
              <Link href={ctaHref} className={cn(buttonVariants({ size: "lg" }), "h-10 px-4 text-sm sm:h-11 sm:px-5 sm:text-base")}>
                {session ? t.dashboard : t.heroCta}
              </Link>
              {!session && (
                <Link href="/login" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-10 bg-card px-4 text-sm sm:h-11 sm:px-5 sm:text-base")}>
                  {t.login}
                </Link>
              )}
            </div>
          </div>

          <div className="rise min-w-0 [--delay:850ms]">
            <HeroPreview labels={{ template: t.previewTemplate, accent: t.previewAccent }} />
          </div>
        </section>

        {/* ---------- How it works (a real sequence) ---------- */}
        <section className="border-y bg-card">
          <div className="mx-auto w-full max-w-6xl px-6 py-16">
            <h2 className="reveal text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.stepsTitle}</h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {t.steps.map((step, i) => (
                <li key={step.title} className="reveal grid gap-3" style={{ "--order": i } as React.CSSProperties}>
                  <span className="font-heading text-4xl font-semibold text-primary/35">{i + 1}</span>
                  <p className="text-base font-semibold sm:text-lg">{step.title}</p>
                  <p className="text-muted-foreground">{step.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- The three templates (real renders) ---------- */}
        <section id="templates" className="mx-auto w-full max-w-6xl px-6 py-20">
          <div className="reveal mb-12 grid max-w-2xl gap-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.templatesTitle}</h2>
            <p className="text-base text-muted-foreground sm:text-lg">{t.templatesBody}</p>
          </div>
          <TemplateGallery />
        </section>

        {/* ---------- Portfolios people built here (hidden until someone has published one) ---------- */}
        {portfolios.length > 0 && (
          <section id="portfolios" className="border-y bg-card">
            <div className="mx-auto w-full max-w-6xl px-6 py-20">
              <div className="reveal mb-12 grid max-w-2xl gap-3">
                <h2 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.portfoliosTitle}</h2>
                <p className="text-base text-muted-foreground sm:text-lg">{t.portfoliosBody}</p>
              </div>
              <PortfolioShowcase portfolios={portfolios} viewLabel={t.portfoliosView} />
            </div>
          </section>
        )}

        {/* ---------- Everything included ---------- */}
        <section id="features">
          <div className="mx-auto w-full max-w-6xl px-6 py-20">
            <h2 className="reveal max-w-xl text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.featuresTitle}</h2>
            <div className="mt-12 grid gap-12 md:grid-cols-3">
              {t.features.map((col, i) => {
                const Icon = GROUP_ICONS[i];
                return (
                  <div key={col.group} className="reveal" style={{ "--order": i } as React.CSSProperties}>
                    <h3 className="flex items-center gap-3 border-b pb-3 text-lg font-semibold">
                      <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      {col.group}
                    </h3>
                    <ul className="mt-4 grid gap-3">
                      {col.items.map((item) => (
                        <li key={item} className="flex gap-3">
                          <CheckIcon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- FAQ: native <details>, works without JavaScript ---------- */}
        <section id="faq" className="mx-auto w-full max-w-3xl px-6 py-20">
          <h2 className="reveal text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.faqTitle}</h2>
          <div className="reveal mt-8 divide-y rounded-2xl border bg-card">
            {t.faq.map((item) => (
              <details key={item.q} className="group px-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-medium">
                  {item.q}
                  <ChevronDownIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-5 leading-relaxed text-muted-foreground duration-300 animate-in fade-in slide-in-from-top-2">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- The team behind the project ---------- */}
        <section id="team" className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="reveal mb-8 grid max-w-2xl gap-3">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-[1.75rem]">{t.teamTitle}</h2>
            <p className="text-base text-muted-foreground sm:text-lg">{t.teamBody}</p>
          </div>
          <TeamGrid members={TEAM} lang={lang} />
        </section>

        {/* ---------- Closing call to action ---------- */}
        <section className="mx-auto w-full max-w-6xl px-6 pb-20">
          <div className="reveal flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-8 text-primary-foreground sm:p-12 md:flex-row md:items-end">
            <div className="grid gap-3">
              <p className="font-heading text-2xl leading-tight font-semibold tracking-tight font-stretch-expanded sm:text-3xl md:text-4xl">
                {t.ctaTitle}
              </p>
              <p className="max-w-md opacity-85">{t.ctaBody}</p>
            </div>
            <Link href={ctaHref} className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "h-10 px-4 text-sm sm:h-11 sm:px-5 sm:text-base")}>
              {session ? t.dashboard : t.heroCta}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted-foreground">
          <div className="grid gap-1">
            <Logo className="text-base text-foreground" />
            <p>{t.credit}</p>
          </div>
          <p>{t.builtWith}</p>
        </div>
      </footer>
    </div>
  );
}
