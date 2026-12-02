/**
 * Template 2: Modern – a product-style site.
 * Frosted header with a pill menu, a hero with soft colour and a framed
 * photo, number tiles, a details panel, and a full-width coloured footer.
 */
import { MapPinIcon } from "lucide-react";
import { PersonName } from "@/components/person-name";
import {
  Action,
  BackToTop,
  ContactAction,
  FooterNote,
  HeaderNav,
  HeroActions,
  footerLinks,
  formatNumber,
  headerLinks,
  indexLabel,
  profileStats,
  resumeHref,
} from "./chrome";
import { MobileMenu } from "./mobile-menu";
import { SectionLink } from "./section-link";
import {
  ContactDetails,
  PortfolioAvatar,
  SectionBody,
  SocialLinks,
  templateText,
  visibleSections,
  type TemplateProps,
} from "./shared";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

export function ModernTemplate(props: TemplateProps) {
  const { profile, socials, language } = props.data;
  const t = templateText(props.data);
  const sections = visibleSections(props);
  const links = headerLinks(props);
  const stats = profileStats(props);
  const resume = resumeHref(props.username);

  return (
    <div className="flex flex-1 flex-col">
      <header className="pf-header sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6">
          <SectionLink target="top" className="flex min-w-0 items-center gap-3 font-heading font-semibold">
            <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-9 rounded-xl" />
            <span className="truncate">{profile.name}</span>
          </SectionLink>

          <HeaderNav
            links={links}
            label={t.portfolio.sectionsLabel}
            className="hidden rounded-full border border-pf-border bg-pf-card/60 p-1 @3xl:block"
            linkClassName="text-pf-muted hover:bg-pf-bg hover:text-pf-fg aria-[current=location]:bg-pf-accent aria-[current=location]:text-pf-on-accent aria-[current=location]:hover:bg-pf-accent aria-[current=location]:hover:text-pf-on-accent"
          />

          <div className="flex items-center gap-2">
            <ContactAction {...props} variant="solid" className="hidden py-2 @xl:inline-flex" />
            <MobileMenu links={footerLinks(props)} label={t.portfolio.menu} className="@3xl:hidden" />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <div className="relative overflow-hidden">
          <div aria-hidden="true" className="pf-glow absolute inset-0" />
          <div aria-hidden="true" className="pf-grid absolute inset-0 opacity-50" />

          <div className="relative mx-auto max-w-6xl px-6 pt-12 pb-12 @3xl:pt-20 @3xl:pb-16">
            <div className="grid items-center gap-8 @3xl:grid-cols-[1fr_auto] @3xl:gap-16">
              <div className="min-w-0">
                {profile.location && (
                  <p
                    data-hero
                    className="inline-flex items-center gap-1.5 rounded-full border border-pf-border bg-pf-bg/70 px-3 py-1 text-sm text-pf-muted backdrop-blur"
                  >
                    <MapPinIcon className="size-4 text-pf-accent-text" /> {profile.location}
                  </p>
                )}

                <div data-hero className="mt-5" style={delay(100)}>
                  <PersonName name={profile.name} max={4.25} base={1.75} grow={7} className="leading-[1.08] font-semibold tracking-tight" />
                  {profile.headline && (
                    <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pf-muted @3xl:text-xl">{profile.headline}</p>
                  )}
                </div>

                <div data-hero className="mt-8" style={delay(200)}>
                  <HeroActions {...props} primary="solid" secondary="outline" />
                  <SocialLinks socials={socials} className="mt-5 -ml-2" />
                </div>
              </div>

              {/* Photo in a gradient frame. On a small screen it comes first. */}
              <div data-hero className="order-first @3xl:order-none" style={delay(150)}>
                <div className="w-fit rounded-[2rem] bg-linear-to-br from-pf-accent to-pf-accent/15 p-1.5 shadow-[0_30px_60px_-30px_var(--pf-accent)]">
                  <PortfolioAvatar
                    src={profile.avatarUrl}
                    name={profile.name}
                    className="size-28 rounded-[1.6rem] ring-4 ring-pf-bg @3xl:size-60"
                  />
                </div>
              </div>
            </div>

            {stats.length > 0 && (
              <dl
                data-hero
                className="mt-12 grid grid-cols-2 gap-3 @3xl:grid-cols-(--cols)"
                style={{ ...delay(300), "--cols": `repeat(${stats.length}, minmax(0, 1fr))` } as React.CSSProperties}
              >
                {stats.map((stat) => (
                  <div key={stat.key} className="flex flex-col-reverse rounded-2xl border border-pf-border bg-pf-bg/70 p-5 backdrop-blur">
                    <dt className="text-sm text-pf-muted">{stat.label}</dt>
                    <dd className="font-heading text-3xl font-bold text-pf-accent-text">{formatNumber(stat.value, language)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>

        {/* Details panel + sections */}
        <div className="mx-auto max-w-6xl px-6 pt-6 pb-20 @3xl:pt-10">
          <div className="grid gap-12 @5xl:grid-cols-[17rem_1fr]">
            <aside className="@5xl:sticky @5xl:top-24 @5xl:self-start">
              <div className="grid gap-5 rounded-3xl border border-pf-border bg-pf-card/60 p-6">
                <p className="font-heading text-lg font-semibold">{t.portfolio.details}</p>
                <ContactDetails profile={profile} className="@2xl:grid-cols-3 @5xl:grid-cols-1" />
                {resume && (
                  <Action variant="outline" href={resume} className="w-full">
                    {t.portfolio.downloadResume}
                  </Action>
                )}
              </div>
            </aside>

            <div className="grid min-w-0 gap-16">
              {sections.map((key, index) => (
                <section key={key} id={key} className="scroll-mt-24">
                  <div className="mb-8 flex items-center gap-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-pf-accent text-sm font-semibold text-pf-on-accent tabular-nums">
                      {indexLabel(index, language)}
                    </span>
                    <h2 className="font-heading text-2xl font-semibold tracking-tight @3xl:text-3xl">{t.sections[key]}</h2>
                    <span className="h-px flex-1 bg-pf-border" aria-hidden="true" />
                  </div>
                  <SectionBody sectionKey={key} variant="modern" {...props} />
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer in the accent colour */}
      <footer className="bg-pf-accent text-pf-on-accent">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 @3xl:grid-cols-[1.5fr_1fr_1fr]">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-11 rounded-xl bg-pf-on-accent/15" />
              <p className="font-heading text-xl font-semibold">{profile.name}</p>
            </div>
            {profile.headline && <p className="mt-4 max-w-sm leading-relaxed opacity-80">{profile.headline}</p>}
            {profile.email && (
              <Action variant="inverse" href={`mailto:${profile.email}`} className="mt-6">
                {t.portfolio.emailMe}
              </Action>
            )}
          </div>

          <div>
            <p className="text-sm font-semibold opacity-70">{t.portfolio.explore}</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5">
              {footerLinks(props).map((link) => (
                <li key={link.key}>
                  <SectionLink target={link.key} className="opacity-90 hover:underline hover:underline-offset-4 hover:opacity-100">
                    {link.label}
                  </SectionLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold opacity-70">{t.portfolio.connect}</p>
            <SocialLinks
              socials={socials}
              className="mt-3 -ml-2"
              linkClassName="text-pf-on-accent/85 hover:bg-pf-on-accent/15 hover:text-pf-on-accent"
            />
            {resume && (
              <a href={resume} className="mt-4 inline-block font-medium underline-offset-4 hover:underline">
                {t.portfolio.downloadResume}
              </a>
            )}
          </div>
        </div>

        <div className="border-t border-pf-on-accent/20">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5">
            <FooterNote data={props.data} username={props.username} className="flex-1 opacity-80" />
            <BackToTop label={t.portfolio.backToTop} />
          </div>
        </div>
      </footer>
    </div>
  );
}
