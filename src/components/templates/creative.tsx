/**
 * Template 3: Creative – loud typography.
 * A header with the name as a wordmark, a huge stretched name over a drifting colour
 * mesh, a strip of skills that slides by, big sections with outlined numbers, and an
 * inverted "let's talk" footer.
 */
import { Fragment } from "react";
import { ArrowUpRightIcon, MapPinIcon } from "lucide-react";
import { PersonName } from "@/components/person-name";
import { BackToTop, ContactAction, FooterNote, HeaderNav, HeroActions, footerLinks, headerLinks, indexLabel, resumeHref } from "./chrome";
import { MobileMenu } from "./mobile-menu";
import { SectionLink } from "./section-link";
import { PortfolioAvatar, SectionBody, SocialLinks, templateText, visibleSections, type TemplateProps } from "./shared";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

/** The skills, repeated enough times that the sliding strip never shows a gap. */
function SkillsStrip({ skills }: { skills: string[] }) {
  const oneRound = skills.reduce((width, skill) => width + Array.from(skill).length * 15 + 100, 0);
  const repeat = Math.max(1, Math.ceil(2800 / oneRound));
  const half = Array.from({ length: repeat }, (_, round) => round);

  return (
    // The same words are in the Skills section, so screen readers skip this strip.
    <div aria-hidden="true" className="pf-noise border-b border-pf-border bg-pf-accent py-5 text-pf-on-accent">
      <div className="pf-marquee">
        <ul className="pf-marquee-track">
          {[0, 1].map((copy) => (
            <Fragment key={copy}>
              {half.map((round) =>
                skills.map((skill) => (
                  <li key={`${round}-${skill}`} className="flex items-center font-heading text-2xl font-semibold whitespace-nowrap @3xl:text-3xl">
                    {skill}
                    <span className="px-7 text-lg opacity-60">✦</span>
                  </li>
                )),
              )}
            </Fragment>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function CreativeTemplate(props: TemplateProps) {
  const { profile, socials, language, skills } = props.data;
  const t = templateText(props.data);
  const sections = visibleSections(props);
  const links = headerLinks(props);
  const resume = resumeHref(props.username);
  const mailto = profile.email ? `mailto:${profile.email}` : undefined;

  const talkHeading = (
    <>
      {t.portfolio.letsTalk}
      <ArrowUpRightIcon className="ml-[0.1em] inline size-[0.75em] align-baseline transition-transform duration-300 group-hover:translate-x-2 group-hover:-translate-y-2" />
    </>
  );
  const talkClass = "block font-heading text-[11cqi] leading-[0.98] font-bold tracking-tight text-balance font-stretch-expanded @3xl:text-[7.5cqi]";

  return (
    <div className="flex flex-1 flex-col">
      <header className="pf-header sticky top-0 z-30">
        <div className="flex h-16 items-center justify-between gap-4 px-6 @3xl:px-12">
          <SectionLink target="top" className="flex min-w-0 items-center gap-2.5 font-heading font-bold">
            <span className="size-2.5 shrink-0 rounded-full bg-pf-accent shadow-[0_0_0_4px_color-mix(in_oklab,var(--pf-accent)_22%,transparent)]" aria-hidden="true" />
            <span className="truncate">{profile.name}</span>
          </SectionLink>

          <div className="flex items-center gap-3">
            <HeaderNav
              links={links}
              label={t.portfolio.sectionsLabel}
              className="hidden @3xl:block"
              linkClassName="text-pf-muted hover:text-pf-accent-text aria-[current=location]:bg-pf-accent/10 aria-[current=location]:text-pf-accent-text"
            />
            <ContactAction {...props} variant="outline" className="hidden py-2 @xl:inline-flex" />
            <MobileMenu links={footerLinks(props)} label={t.portfolio.menu} className="@3xl:hidden" />
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <div className="pf-noise relative overflow-hidden border-b border-pf-border">
          <div aria-hidden="true" className="pf-aurora absolute inset-0 opacity-70" />
          <div className="relative px-6 pt-12 pb-12 @3xl:px-12 @3xl:pt-20 @3xl:pb-24">
            <div data-hero className="flex flex-wrap items-center justify-between gap-4 text-sm text-pf-muted">
              {profile.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon className="size-4" /> {profile.location}
                </span>
              ) : (
                <span />
              )}
              <SocialLinks socials={socials} />
            </div>

            <div data-hero className="mt-10" style={delay(100)}>
              <PersonName name={profile.name} wide max={6.5} base={1} grow={10} className="leading-[1.08] font-bold tracking-tight font-stretch-expanded" />
            </div>

            <div data-hero className="mt-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-8" style={delay(200)}>
              <div className="flex min-w-0 flex-wrap items-center gap-5">
                <div className="pf-ring relative rounded-full">
                  <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-16 rounded-full ring-4 ring-pf-bg @3xl:size-24" />
                </div>
                {profile.headline && <p className="max-w-xl text-xl leading-snug @3xl:text-[2rem] @3xl:leading-tight">{profile.headline}</p>}
              </div>
              <HeroActions {...props} primary="solid" secondary="outline" />
            </div>
          </div>
        </div>

        {skills.length > 0 && <SkillsStrip skills={skills} />}

        {/* Sections: a big outlined number, the title in the accent colour */}
        {sections.map((key, index) => (
          <section
            key={key}
            id={key}
            className="grid scroll-mt-24 gap-8 border-b border-pf-border px-6 py-16 @3xl:grid-cols-[17rem_1fr] @3xl:px-12 @3xl:py-24"
          >
            <div>
              <p className="font-heading text-6xl leading-none font-bold text-transparent opacity-40 [-webkit-text-stroke:1.5px_var(--pf-fg)] tabular-nums @3xl:text-7xl">
                {indexLabel(index, language)}
              </p>
              <h2 className="mt-4 font-heading text-2xl font-semibold tracking-tight break-words text-pf-accent-text @3xl:text-3xl">
                {t.sections[key]}
              </h2>
            </div>
            <div className="min-w-0">
              <SectionBody sectionKey={key} variant="creative" {...props} />
            </div>
          </section>
        ))}
      </main>

      {/* Footer: inverted colours, a huge "let's talk" */}
      <footer className="pf-noise relative overflow-hidden bg-pf-fg text-pf-bg">
        <span aria-hidden="true" className="absolute -top-32 -right-20 size-[32rem] rounded-full bg-pf-accent/35 blur-3xl" />
        <div className="relative px-6 pt-16 pb-10 @3xl:px-12 @3xl:pt-28">
          <p className="text-sm opacity-60">{t.portfolio.letsTalkBody}</p>
          <h2 className="mt-5">
            {mailto ? (
              <a href={mailto} className={`group ${talkClass}`}>
                {talkHeading}
              </a>
            ) : sections.includes("contact") ? (
              <SectionLink target="contact" className={`group ${talkClass}`}>
                {talkHeading}
              </SectionLink>
            ) : (
              <span className={talkClass}>{t.portfolio.letsTalk}</span>
            )}
          </h2>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {footerLinks(props).map((link) => (
                <li key={link.key}>
                  <SectionLink target={link.key} className="opacity-70 hover:opacity-100 hover:underline hover:underline-offset-4">
                    {link.label}
                  </SectionLink>
                </li>
              ))}
              {resume && (
                <li>
                  <a href={resume} className="font-medium underline-offset-4 hover:underline">
                    {t.portfolio.downloadResume}
                  </a>
                </li>
              )}
            </ul>
            <SocialLinks
              socials={socials}
              className="-mr-2"
              linkClassName="text-pf-bg/70 hover:bg-pf-bg/10 hover:text-pf-bg"
            />
          </div>
        </div>

        <div className="relative border-t border-pf-bg/15 px-6 py-5 @3xl:px-12">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 opacity-70">
            <FooterNote data={props.data} username={props.username} className="flex-1" />
            <BackToTop label={t.portfolio.backToTop} />
          </div>
        </div>
      </footer>
    </div>
  );
}
