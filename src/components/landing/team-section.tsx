/**
 * The team band: heading, a small "8 members · University" line and one photo card per
 * member (team-grid.tsx). Admins also see an "Add / edit team" button and a pencil on each
 * photo; they are only rendered for admins, and /dashboard/team/edit and its actions check the
 * admin role again.
 */
import Link from "next/link";
import { GraduationCapIcon, PencilLineIcon, UsersIcon } from "lucide-react";
import { SectionHeading } from "@/components/landing/section-heading";
import { TeamGrid } from "@/components/landing/team-grid";
import { buttonVariants } from "@/components/ui/button";
import type { Dictionary, Lang } from "@/lib/i18n";
import type { TeamMember } from "@/lib/team";

type Props = { t: Dictionary["landing"]; lang: Lang; members: TeamMember[]; isAdmin: boolean };

export function TeamSection({ t, lang, members, isAdmin }: Props) {
  // "৮" in Bangla, "8" in English.
  const count = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en").format(members.length);

  return (
    <section id="team" className="border-y bg-card">
      <div className="mx-auto w-full max-w-6xl px-6 py-20 sm:py-24">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <SectionHeading eyebrow={t.eyebrow.team} title={t.teamTitle} body={t.teamBody} lang={lang} />
          <div className="reveal flex flex-wrap items-center gap-2">
            <ul className="flex flex-wrap gap-2 text-sm text-muted-foreground">
              <li className="inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5">
                <UsersIcon className="size-4 text-primary" aria-hidden="true" />
                {count} {t.teamMembers}
              </li>
              <li className="inline-flex items-center gap-2 rounded-full border bg-background px-3.5 py-1.5">
                <GraduationCapIcon className="size-4 text-primary" aria-hidden="true" />
                {t.teamUniversity}
              </li>
            </ul>
            {isAdmin && (
              <Link href="/dashboard/team/edit" title={t.teamAdminOnly} className={buttonVariants({ size: "lg", className: "h-9 rounded-full px-4" })}>
                <PencilLineIcon aria-hidden="true" />
                {t.teamManage}
              </Link>
            )}
          </div>
        </div>

        <TeamGrid
          members={members}
          lang={lang}
          isAdmin={isAdmin}
          labels={{ studentId: t.teamStudentId, phone: t.teamPhone, edit: t.teamEditOne }}
        />
      </div>
    </section>
  );
}
