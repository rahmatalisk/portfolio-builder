/** The team band: heading, a small "8 members · University" line, and the cards. */
import { GraduationCapIcon, UsersIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { TeamGrid } from "@/components/landing/team-grid";
import type { Dictionary, Lang } from "@/lib/i18n";
import type { TeamMember } from "@/lib/team";

export function TeamSection({ t, lang, members }: { t: Dictionary["landing"]; lang: Lang; members: TeamMember[] }) {
  // "৮" in Bangla, "8" in English.
  const count = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en").format(members.length);

  return (
    <section id="team" className="border-y bg-card">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHeading eyebrow={t.eyebrow.team} title={t.teamTitle} body={t.teamBody} lang={lang} />
          <ul className="reveal flex flex-wrap gap-2 text-sm text-muted-foreground">
            <li className="inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5">
              <UsersIcon className="size-4 text-primary" aria-hidden="true" />
              {count} {t.teamMembers}
            </li>
            <li className="inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5">
              <GraduationCapIcon className="size-4 text-primary" aria-hidden="true" />
              {t.teamUniversity}
            </li>
          </ul>
        </div>
        <TeamGrid members={members} lang={lang} />
      </div>
    </section>
  );
}
