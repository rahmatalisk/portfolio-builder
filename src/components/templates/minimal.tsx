/**
 * Template 1: Minimal – an editorial page.
 * Big serif name, a framed photo, hairline rules, numbered sections with a title
 * that stays in view while you read, and a quiet footer. Like a well-set magazine.
 */
import { PersonName } from "@/components/person-name";
import { BackToTop, FooterNote, HeaderNav, HeroActions, footerLinks, formatNumber, headerLinks, indexLabel, profileStats, resumeHref } from "./chrome";
import { MobileMenu } from "./mobile-menu";
import { SectionLink } from "./section-link";
import { PortfolioAvatar, SectionBody, SocialLinks, templateText, visibleSections, type TemplateProps } from "./shared";
import { cn } from "@/lib/utils";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

export function MinimalTemplate(props: TemplateProps) {
  const { profile, socials, language } = props.data;
  const t = templateText(props.data);
  const sections = visibleSections(props);
  const links = headerLinks(props);
  const resume = resumeHref(props.username);
  const stats = profileStats(props);

  return (
    <div className="flex flex-1 flex-col">
      <header className="pf-header sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-6">
          <SectionLink target="top" className="flex min-w-0 items-center gap-3">
            <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-8 rounded-full" />
            <span className="truncate font-serif text-xl leading-none">{profile.name}</span>
          </SectionLink>

          <HeaderNav
            links={links}
            label={t.portfolio.sectionsLabel}
            className="hidden @2xl:block"
            linkClassName="rounded-none px-3 py-1 text-pf-muted decoration-pf-accent decoration-2 underline-offset-[10px] hover:text-pf-fg aria-[current=location]:text-pf-fg aria-[current=location]:underline"
          />
          <MobileMenu links={footerLinks(props)} label={t.portfolio.menu} className="@2xl:hidden" />
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-5xl px-6">
          {/* Intro: a large serif name, with a framed portrait beside it */}
          <div className="grid gap-10 pt-12 pb-14 @3xl:grid-cols-[minmax(0,1fr)_17rem] @3xl:items-end @3xl:gap-16 @3xl:pt-24 @3xl:pb-20">
            <div className="min-w-0">
              {profile.location && (
                <p data-hero className={cn("flex items-center gap-3 text-xs font-medium text-pf-muted", language === "en" && "tracking-[0.24em] uppercase")}>
                  <span className="h-px w-10 bg-pf-accent" aria-hidden="true" />
                  {profile.location}
                </p>
              )}

              <div data-hero className="mt-6" style={delay(100)}>
                <PersonName name={profile.name} max={7} base={2.4} grow={11} className="font-serif font-normal leading-[0.95] tracking-tight" />
                {profile.headline && (
                  <p className="mt-6 max-w-2xl font-serif text-2xl leading-snug text-pf-muted italic @3xl:text-[2rem]">{profile.headline}</p>
                )}
              </div>

              <div data-hero className="mt-10" style={delay(200)}>
                <HeroActions {...props} primary="ink" secondary="outline" />
                <SocialLinks socials={socials} className="mt-6 -ml-2.5" />
              </div>
            </div>

            <div data-hero className="order-first @3xl:order-none" style={delay(150)}>
              <div className="relative w-36 @3xl:mx-auto @3xl:w-full">
                {/* A thin outline, moved a little: it looks like the frame of a print. */}
                <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-[1.75rem] border border-pf-fg/25" />
                <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="relative aspect-[4/5] w-full rounded-[1.75rem]" />
              </div>
            </div>
          </div>

          {/* A few real numbers, set like the details line of a printed CV */}
          {stats.length > 0 && (
            <dl
              data-hero
              className="grid grid-cols-2 gap-y-8 border-y border-pf-border py-8 @3xl:grid-cols-(--cols) @3xl:gap-y-0"
              style={{ ...delay(300), "--cols": `repeat(${stats.length}, minmax(0, 1fr))` } as React.CSSProperties}
            >
              {stats.map((stat) => (
                <div key={stat.key} className="flex flex-col-reverse gap-2 border-pf-border @3xl:border-l @3xl:pl-8 @3xl:first:border-l-0 @3xl:first:pl-0">
                  <dt className={cn("text-xs text-pf-muted", language === "en" ? "tracking-[0.18em] uppercase" : "text-sm")}>{stat.label}</dt>
                  <dd className="font-serif text-5xl leading-none tabular-nums @3xl:text-6xl">{formatNumber(stat.value, language)}</dd>
                </div>
              ))}
            </dl>
          )}

          {/* Sections: the number and the title wait in the left column while you read */}
          <div className={cn(stats.length > 0 ? "mt-6" : "")}>
            {sections.map((key, index) => (
              <section
                key={key}
                id={key}
                className={cn(
                  "scroll-mt-20 py-14 @3xl:grid @3xl:grid-cols-[13rem_minmax(0,1fr)] @3xl:gap-12 @3xl:py-20",
                  index > 0 && "border-t border-pf-border",
                )}
              >
                <div className="mb-8 @3xl:mb-0">
                  <div className="@3xl:sticky @3xl:top-28">
                    <p className="font-mono text-xs tracking-[0.2em] text-pf-muted tabular-nums">{indexLabel(index, language)}</p>
                    <h2 className="mt-3 font-serif text-4xl leading-none tracking-tight @3xl:text-[2.6rem]">{t.sections[key]}</h2>
                    <span className="mt-5 block h-px w-10 bg-pf-accent" aria-hidden="true" />
                  </div>
                </div>
                <div className="min-w-0">
                  <SectionBody sectionKey={key} variant="minimal" {...props} />
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>

      <footer className="border-t border-pf-border">
        <div className="mx-auto grid max-w-5xl gap-10 px-6 py-16">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="min-w-0">
              <p className="font-serif text-5xl leading-none tracking-tight @3xl:text-7xl">{profile.name}</p>
              {profile.headline && <p className="mt-4 max-w-md font-serif text-xl text-pf-muted italic">{profile.headline}</p>}
            </div>
            <SocialLinks socials={socials} className="-mr-2.5" />
          </div>

          <ul className="flex flex-wrap gap-x-7 gap-y-2 border-t border-pf-border pt-8 text-sm text-pf-muted">
            {footerLinks(props).map((link) => (
              <li key={link.key}>
                <SectionLink target={link.key} className="hover:text-pf-fg hover:underline hover:underline-offset-4">
                  {link.label}
                </SectionLink>
              </li>
            ))}
            {resume && (
              <li>
                <a href={resume} className="font-medium text-pf-fg underline-offset-4 hover:underline">
                  {t.portfolio.downloadResume}
                </a>
              </li>
            )}
          </ul>

          <div className="grid gap-4 border-t border-pf-border pt-6 text-pf-muted">
            <FooterNote data={props.data} username={props.username} />
            <BackToTop label={t.portfolio.backToTop} className="w-fit text-pf-fg" />
          </div>
        </div>
      </footer>
    </div>
  );
}
