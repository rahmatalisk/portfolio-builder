/**
 * Template 2: Modern – a product-style site with glass and soft colour.
 * A floating glass header, an aurora hero with a photo in a turning ring of light,
 * a glass stat bar, a details card that follows you, large section titles, and a
 * full-width coloured footer with a big "let's talk".
 */
import { ArrowUpRightIcon } from "lucide-react";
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
  const mailto = profile.email ? `mailto:${profile.email}` : undefined;

  return (
    <div className="relative flex flex-1 flex-col overflow-x-clip">
      {/* Colour behind the top of the page (header and hero), fading into the page colour */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[46rem] overflow-hidden">
        <div className="pf-aurora absolute inset-0" />
        <div className="pf-grid absolute inset-0 opacity-40" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-linear-to-b from-transparent to-pf-bg" />
      </div>

      {/* A floating glass bar */}
      <header className="sticky top-3 z-30 mt-3 px-3 @3xl:px-6">
        <div className="pf-glass mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-full pr-2 pl-2.5">
          <SectionLink target="top" className="flex min-w-0 items-center gap-2.5 font-heading font-semibold">
            <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-9 rounded-full" />
            <span className="truncate">{profile.name}</span>
          </SectionLink>

          <HeaderNav
            links={links}
            label={t.portfolio.sectionsLabel}
            className="hidden @3xl:block"
            linkClassName="text-pf-muted hover:bg-pf-fg/8 hover:text-pf-fg aria-[current=location]:bg-pf-accent aria-[current=location]:text-pf-on-accent aria-[current=location]:hover:bg-pf-accent aria-[current=location]:hover:text-pf-on-accent"
          />

          <div className="flex items-center gap-2">
            <ContactAction {...props} variant="solid" className="hidden py-2 @xl:inline-flex" />
            <MobileMenu
              links={footerLinks(props)}
              label={t.portfolio.menu}
              className="@3xl:hidden"
              buttonClassName="border-0 bg-pf-fg/8"
              panelClassName="mt-3 rounded-3xl border border-pf-border"
            />
          </div>
        </div>
      </header>

      <main className="relative flex-1">
        {/* Hero */}
        <div className="mx-auto max-w-6xl px-6 pt-12 pb-10 @3xl:pt-20 @3xl:pb-14">
          <div className="grid items-center gap-12 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:gap-16">
            <div className="min-w-0">
              {profile.location && (
                <p data-hero className="pf-glass inline-flex items-center gap-2.5 rounded-full py-1.5 pr-4 pl-3 text-sm text-pf-muted">
                  <span className="relative flex size-2" aria-hidden="true">
                    <span className="absolute inline-flex size-full animate-ping rounded-full bg-pf-accent opacity-60" />
                    <span className="relative inline-flex size-2 rounded-full bg-pf-accent" />
                  </span>
                  {profile.location}
                </p>
              )}

              <div data-hero className="mt-6" style={delay(100)}>
                <PersonName name={profile.name} max={5} base={2} grow={8} className="pf-gradient-text leading-[1.05] font-bold tracking-tight" />
                {profile.headline && (
                  <p className="mt-6 max-w-2xl text-lg leading-relaxed text-pf-muted @3xl:text-[1.375rem] @3xl:leading-9">{profile.headline}</p>
                )}
              </div>

              <div data-hero className="mt-9" style={delay(200)}>
                <HeroActions {...props} primary="solid" secondary="outline" />
                <SocialLinks socials={socials} className="mt-6 -ml-2.5" />
              </div>
            </div>

            {/* The photo, with a ring of light turning around it. On a small screen it comes first. */}
            <div data-hero className="order-first @3xl:order-none" style={delay(150)}>
              <div className="pf-ring relative mx-auto w-fit rounded-[2.5rem] @3xl:mx-0">
                <PortfolioAvatar
                  src={profile.avatarUrl}
                  name={profile.name}
                  className="size-36 rounded-[2.3rem] ring-[6px] ring-pf-bg shadow-[0_40px_80px_-36px_var(--pf-accent)] @3xl:size-72"
                />
              </div>
            </div>
          </div>

          {stats.length > 0 && (
            // The thin lines between the cells are the gaps (`gap-px`) showing the border colour behind.
            <dl
              data-hero
              className="mt-14 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-pf-border bg-pf-border @3xl:grid-cols-(--cols)"
              style={{ ...delay(300), "--cols": `repeat(${stats.length}, minmax(0, 1fr))` } as React.CSSProperties}
            >
              {stats.map((stat) => (
                <div key={stat.key} className="flex flex-col-reverse gap-1 bg-pf-bg/85 p-6 backdrop-blur @3xl:p-8">
                  <dt className="text-sm text-pf-muted">{stat.label}</dt>
                  <dd className="pf-gradient-text font-heading text-4xl font-bold tabular-nums @3xl:text-5xl">{formatNumber(stat.value, language)}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        {/* Details card + sections */}
        <div className="mx-auto max-w-6xl px-6 pt-8 pb-24 @3xl:pt-12">
          <div className="grid gap-14 @5xl:grid-cols-[17rem_1fr]">
            <aside className="@5xl:sticky @5xl:top-24 @5xl:self-start">
              <div className="pf-card-border grid gap-5 rounded-3xl p-6 [--pf-fill:var(--pf-card)]">
                <p className="font-heading text-lg font-semibold">{t.portfolio.details}</p>
                <ContactDetails profile={profile} className="@2xl:grid-cols-3 @5xl:grid-cols-1" />
                {resume && (
                  <Action variant="outline" href={resume} className="w-full">
                    {t.portfolio.downloadResume}
                  </Action>
                )}
              </div>
            </aside>

            <div className="grid min-w-0 gap-24">
              {sections.map((key, index) => (
                <section key={key} id={key} className="scroll-mt-28">
                  <div className="mb-9">
                    <p className="font-mono text-xs font-semibold tracking-[0.22em] text-pf-accent-text tabular-nums">{indexLabel(index, language)}</p>
                    <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight @3xl:text-5xl">{t.sections[key]}</h2>
                  </div>
                  <SectionBody sectionKey={key} variant="modern" {...props} />
                </section>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer in the accent colour, with grain and a big call to talk */}
      <footer className="pf-noise relative overflow-hidden bg-pf-accent text-pf-on-accent">
        <span aria-hidden="true" className="absolute -top-40 -right-24 size-[34rem] rounded-full bg-pf-on-accent/10 blur-3xl" />
        <span aria-hidden="true" className="absolute -bottom-48 -left-24 size-[30rem] rounded-full bg-black/15 blur-3xl" />

        <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-10 @3xl:pt-24">
          <div className="grid gap-6 @3xl:grid-cols-[1fr_auto] @3xl:items-end">
            <div>
              <p className="text-sm font-medium opacity-70">{t.portfolio.letsTalkBody}</p>
              <h2 className="mt-4 font-heading text-4xl leading-[1.05] font-bold tracking-tight text-balance @3xl:text-6xl">{t.portfolio.letsTalk}</h2>
            </div>
            {mailto ? (
              <Action variant="inverse" href={mailto} className="w-fit">
                {t.portfolio.emailMe} <ArrowUpRightIcon className="size-4" />
              </Action>
            ) : (
              sections.includes("contact") && (
                <Action variant="inverse" to="contact" className="w-fit">
                  {t.portfolio.getInTouch} <ArrowUpRightIcon className="size-4" />
                </Action>
              )
            )}
          </div>

          <div className="mt-16 grid gap-10 border-t border-pf-on-accent/20 pt-10 @3xl:grid-cols-[1.5fr_1fr_1fr]">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-11 rounded-xl bg-pf-on-accent/15" />
                <p className="font-heading text-xl font-semibold">{profile.name}</p>
              </div>
              {profile.headline && <p className="mt-4 max-w-sm leading-relaxed opacity-80">{profile.headline}</p>}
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
                className="mt-3 -ml-2.5"
                linkClassName="text-pf-on-accent/85 hover:bg-pf-on-accent/15 hover:text-pf-on-accent"
              />
              {resume && (
                <a href={resume} className="mt-4 inline-block font-medium underline-offset-4 hover:underline">
                  {t.portfolio.downloadResume}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="relative border-t border-pf-on-accent/20">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-6 py-5">
            <FooterNote data={props.data} username={props.username} className="flex-1 opacity-80" />
            <BackToTop label={t.portfolio.backToTop} />
          </div>
        </div>
      </footer>
    </div>
  );
}
