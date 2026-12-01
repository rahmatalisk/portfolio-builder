/**
 * Template 1: Minimal – one calm column, small accent-coloured headings.
 */
import { MapPinIcon } from "lucide-react";
import { PersonName } from "@/components/person-name";

import { PortfolioAvatar, SectionBody, SocialLinks, templateText, visibleSections, type TemplateProps } from "./shared";

export function MinimalTemplate(props: TemplateProps) {
  const { profile, socials } = props.data;
  const t = templateText(props.data);

  return (
    <div className="mx-auto max-w-2xl px-6 py-14 @2xl:py-20">
      <header className="grid gap-5">
        <PortfolioAvatar src={profile.avatarUrl} name={profile.name} className="size-20 rounded-full" />
        <div>
          <PersonName name={profile.name} max={2.5} base={1.25} grow={4} className="leading-tight font-semibold tracking-tight" />
          {profile.headline && <p className="mt-2 text-lg text-pf-muted">{profile.headline}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-pf-muted">
          {profile.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPinIcon className="size-4" /> {profile.location}
            </span>
          )}
          <SocialLinks socials={socials} className="-ml-2" />
        </div>
      </header>

      {visibleSections(props).map((key) => (
        <section key={key} id={key} className="mt-14 scroll-mt-8">
          <h2 className="mb-5 font-sans text-sm font-semibold text-pf-accent-text">{t.sections[key]}</h2>
          <SectionBody sectionKey={key} variant="minimal" {...props} />
        </section>
      ))}
    </div>
  );
}
