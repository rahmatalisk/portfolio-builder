/**
 * Template 2: Modern – accent banner, rounded photo, side panel with details.
 */

import { PersonName } from "@/components/person-name";
import {
  ContactDetails,
  PortfolioAvatar,
  SectionBody,
  SocialLinks,
  templateText,
  visibleSections,
  type TemplateProps,
} from "./shared";

export function ModernTemplate(props: TemplateProps) {
  const { profile, socials } = props.data;
  const t = templateText(props.data);

  return (
    <div>
      <div className="h-36 bg-pf-accent @3xl:h-48" />

      <div className="mx-auto max-w-5xl px-6 pb-16">
        <header className="-mt-14 flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <div className="flex min-w-0 flex-col gap-4 @xl:flex-row @xl:items-start @3xl:flex-1">
            <PortfolioAvatar
              src={profile.avatarUrl}
              name={profile.name}
              className="size-28 rounded-3xl ring-4 ring-pf-bg"
            />
            {/* pt-16 starts the name just below the banner, so it stays readable. */}
            <div className="min-w-0 @xl:flex-1 @xl:pt-16">
              <PersonName name={profile.name} max={2} base={1.1} grow={3} className="leading-tight font-semibold tracking-tight" />
              {profile.headline && <p className="mt-1 text-pf-muted">{profile.headline}</p>}
            </div>
          </div>
          <SocialLinks socials={socials} className="-ml-2 @3xl:ml-0" />
        </header>

        <div className="mt-12 grid gap-12 @3xl:grid-cols-[15rem_1fr]">
          {/* Side panel */}
          <aside className="@3xl:sticky @3xl:top-8 @3xl:self-start">
            <div className="grid gap-4 rounded-2xl bg-pf-card p-5">
              <p className="font-heading text-lg font-semibold">{t.portfolio.details}</p>
              <ContactDetails profile={profile} />
            </div>
          </aside>

          {/* Sections in the owner's order */}
          <div className="grid min-w-0 gap-14">
            {visibleSections(props).map((key) => (
              <section key={key} id={key} className="scroll-mt-8">
                <h2 className="mb-6 flex items-center gap-3 text-2xl font-semibold tracking-tight">
                  <span className="h-6 w-1.5 rounded-full bg-pf-accent" aria-hidden="true" />
                  {t.sections[key]}
                </h2>
                <SectionBody sectionKey={key} variant="modern" {...props} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
