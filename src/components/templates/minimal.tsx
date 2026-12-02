/**
 * Template 1: Minimal – an editorial single column.
 * Frosted header, a calm intro, numbered sections like a printed page,
 * and a quiet footer.
 */
import { MapPinIcon } from "lucide-react";
import { PersonName } from "@/components/person-name";
import { BackToTop, FooterNote, HeaderNav, HeroActions, footerLinks, formatNumber, headerLinks, indexLabel, profileStats, resumeHref } from "./chrome";
import { MobileMenu } from "./mobile-menu";
import { SectionLink } from "./section-link";
import { PortfolioAvatar, SectionBody, SocialLinks, templateText, visibleSections, type TemplateProps } from "./shared";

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
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-6">
          <SectionLink target="top" className="flex min-w-0 items-center gap-2.5 font-heading font-semibold">
            <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-8 rounded-full" />
            <span className="truncate">{profile.name}</span>
          </SectionLink>

          <HeaderNav
            links={links}
            label={t.portfolio.sectionsLabel}
            className="hidden @2xl:block"
            linkClassName="text-pf-muted hover:bg-pf-card hover:text-pf-fg aria-[current=location]:bg-pf-card aria-[current=location]:text-pf-fg"
          />
          <MobileMenu links={footerLinks(props)} label={t.portfolio.menu} className="@2xl:hidden" />
        </div>
      </header>

      <main className="flex-1">
        <div className="mx-auto max-w-3xl px-6">
          {/* Intro */}
          <div className="pt-14 pb-14 @2xl:pt-24 @2xl:pb-20">
            <div data-hero className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <PortfolioAvatar
                src={profile.avatarUrl}
                name={profile.name}
                className="size-20 rounded-full ring-4 ring-pf-accent/15 @2xl:size-24"
              />
              {profile.location && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-pf-border px-3 py-1 text-sm text-pf-muted">
                  <MapPinIcon className="size-4" /> {profile.location}
                </span>
              )}
            </div>

            <div data-hero className="mt-8" style={delay(100)}>
              <PersonName name={profile.name} max={3.5} base={1.5} grow={6} className="leading-[1.1] font-semibold tracking-tight" />
              {profile.headline && (
                <p className="mt-4 max-w-xl text-xl leading-relaxed text-pf-muted @2xl:text-2xl">{profile.headline}</p>
              )}
            </div>

            <div data-hero className="mt-8" style={delay(200)}>
              <HeroActions {...props} primary="ink" secondary="outline" />
              <SocialLinks socials={socials} className="mt-6 -ml-2" />
            </div>

            {/* A few real numbers, set like the details line of a printed CV */}
            {stats.length > 0 && (
              <dl data-hero className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-pf-border pt-6" style={delay(300)}>
                {stats.map((stat) => (
                  <div key={stat.key} className="flex flex-col-reverse">
                    <dt className="text-sm text-pf-muted">{stat.label}</dt>
                    <dd className="font-heading text-2xl font-semibold tabular-nums">{formatNumber(stat.value, language)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Sections, numbered */}
          {sections.map((key, index) => (
            <section
              key={key}
              id={key}
              className="scroll-mt-24 border-t border-pf-border py-12 @2xl:grid @2xl:grid-cols-[9rem_1fr] @2xl:gap-8"
            >
              <h2 className="mb-6 flex items-baseline gap-3 @2xl:mb-0 @2xl:block">
                <span className="text-xs text-pf-muted tabular-nums @2xl:mb-1.5 @2xl:block">{indexLabel(index, language)}</span>
                <span className="font-heading text-base font-semibold text-pf-accent-text">{t.sections[key]}</span>
              </h2>
              <div className="min-w-0">
                <SectionBody sectionKey={key} variant="minimal" {...props} />
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="border-t border-pf-border">
        <div className="mx-auto grid max-w-3xl gap-8 px-6 py-12">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0">
              <p className="font-heading text-lg font-semibold">{profile.name}</p>
              {profile.headline && <p className="mt-1 max-w-sm text-sm text-pf-muted">{profile.headline}</p>}
            </div>
            <SocialLinks socials={socials} className="-mr-2" />
          </div>

          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-pf-muted">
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
