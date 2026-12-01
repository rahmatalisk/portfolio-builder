/**
 * Template 3: Creative – big wide name, full-width section rows, project tiles.
 */

import { PersonName } from "@/components/person-name";
import { PortfolioAvatar, SectionBody, SocialLinks, templateText, visibleSections, type TemplateProps } from "./shared";

export function CreativeTemplate(props: TemplateProps) {
  const { profile, socials } = props.data;
  const t = templateText(props.data);

  return (
    <div>
      <header className="border-b border-pf-border px-6 py-12 @3xl:px-12 @3xl:py-20">
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-pf-muted">
          <span>{profile.location}</span>
          <SocialLinks socials={socials} />
        </div>

        <div className="mt-10">
          <PersonName name={profile.name} wide max={6} base={1} grow={10} className="leading-[1.1] font-bold tracking-tight font-stretch-expanded" />
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-5">
          <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-16 rounded-full" />
          {profile.headline && <p className="max-w-xl text-xl @3xl:text-2xl">{profile.headline}</p>}
        </div>
      </header>

      {visibleSections(props).map((key) => (
        <section
          key={key}
          id={key}
          className="grid scroll-mt-8 gap-6 border-b border-pf-border px-6 py-12 @3xl:grid-cols-[14rem_1fr] @3xl:px-12 @3xl:py-16"
        >
          <h2 className="text-3xl font-semibold tracking-tight text-pf-accent-text font-stretch-expanded">
            {t.sections[key]}
          </h2>
          <div className="min-w-0">
            <SectionBody sectionKey={key} variant="creative" {...props} />
          </div>
        </section>
      ))}
    </div>
  );
}
