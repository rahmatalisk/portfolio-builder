/**
 * "Meet Group A": one card per member.
 *
 * A round profile photo (or the initials on the site's dark green) sits in a double ring
 * under a soft green glow, then the name, a thin divider, the student ID and the phone
 * number (once it is added). A member without a student ID shows the placeholder 0000. Photos and details are set at /dashboard/team/edit (see lib/team-profiles.ts).
 *
 * Admins also get a small pencil on each card. It is only rendered for them,
 * and /dashboard/team/edit checks the admin role again.
 */
import Image from "next/image";
import Link from "next/link";
import { IdCardIcon, PencilLineIcon, PhoneIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { DUMMY_STUDENT_ID, initials, type TeamMember } from "@/lib/team";

type Labels = { studentId: string; phone: string; edit: string };

/** The columns of the home page; the dashboard is narrower (the sidebar takes space), so it passes its own. */
const HOME_COLUMNS = "grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4";

// A soft pool of the site's green behind the photo, and a light spot on the initials.
const GLOW = { backgroundImage: "radial-gradient(70% 90% at 50% 0%, color-mix(in oklab, var(--primary) 24%, transparent), transparent)" };
const SHINE = { backgroundImage: "radial-gradient(circle at 30% 18%, rgb(255 255 255 / 0.3), transparent 55%)" };

export function TeamGrid({
  members,
  lang,
  labels,
  isAdmin,
  className = HOME_COLUMNS,
}: {
  members: TeamMember[];
  lang: Lang;
  labels: Labels;
  isAdmin: boolean;
  className?: string;
}) {
  const number = new Intl.NumberFormat(lang === "bn" ? "bn-BD" : "en", { minimumIntegerDigits: 2 });

  return (
    <ul className={className}>
      {members.map((member, i) => (
        <li
          key={member.name}
          className="reveal group relative isolate flex flex-col items-center overflow-hidden rounded-[1.75rem] border bg-background px-3 pt-9 pb-7 text-center shadow-[0_1px_2px_rgb(16_36_29/0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[0_34px_60px_-36px_rgb(16_36_29/0.6)] sm:px-5"
          style={{ "--order": i % 4 } as React.CSSProperties}
        >
          {/* Glow behind the photo, and a thin light line along the top edge */}
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-48 opacity-70 transition-opacity duration-300 group-hover:opacity-100" style={GLOW} aria-hidden="true" />
          <span className="absolute inset-x-10 top-0 h-px bg-linear-to-r from-transparent via-primary/50 to-transparent" aria-hidden="true" />

          <span className="absolute top-4 left-5 font-mono text-[0.7rem] font-semibold tracking-[0.2em] text-muted-foreground/70" aria-hidden="true">
            {number.format(i + 1)}
          </span>

          {isAdmin && (
            <Link
              href={`/dashboard/team/edit?member=${encodeURIComponent(member.name)}`}
              aria-label={`${labels.edit}: ${member.name}`}
              title={labels.edit}
              className="absolute top-3 right-3 z-10 grid size-8 place-items-center rounded-full border bg-background/80 text-primary backdrop-blur transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              <PencilLineIcon className="size-3.5" aria-hidden="true" />
            </Link>
          )}

          {/* Round photo (or initials) in a double ring */}
          <div className="relative size-24 sm:size-28">
            <span className="absolute -inset-2 rounded-full border border-primary/25 transition-all duration-500 group-hover:scale-105 group-hover:border-primary/50" aria-hidden="true" />
            <div className="relative size-full overflow-hidden rounded-full bg-linear-to-br from-[#1e5a44] to-[#0f221b] ring-4 ring-background shadow-[0_18px_34px_-16px_rgb(0_0_0/0.65)]">
              {member.photo ? (
                <Image
                  src={member.photo}
                  alt={member.name}
                  fill
                  sizes="112px"
                  className="object-cover object-[50%_25%] transition-transform duration-500 ease-out group-hover:scale-110"
                />
              ) : (
                <>
                  <div className="absolute inset-0" style={SHINE} aria-hidden="true" />
                  <span className="absolute inset-0 grid place-items-center font-heading text-3xl font-semibold tracking-tight text-white/95 sm:text-4xl" aria-hidden="true">
                    {initials(member.name)}
                  </span>
                </>
              )}
            </div>
          </div>

          <h3 className="mt-6 text-lg leading-snug font-semibold tracking-tight text-balance" lang="en">
            {member.name}
          </h3>
          <span className="mt-3 h-px w-12 bg-linear-to-r from-transparent via-primary/50 to-transparent" aria-hidden="true" />

          <div className="mt-4 grid justify-items-center gap-2.5">
            <p className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-2.5 py-1 font-mono text-[0.7rem] font-medium tracking-tight whitespace-nowrap text-primary tabular-nums sm:px-3 sm:text-xs">
              <IdCardIcon className="hidden size-3.5 shrink-0 sm:block" aria-hidden="true" />
              <span className="sr-only">{labels.studentId}: </span>
              {member.studentId || DUMMY_STUDENT_ID}
            </p>

            {member.phone && (
              <a
                href={`tel:${member.phone.replace(/[^\d+]/g, "")}`}
                className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground tabular-nums underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                <PhoneIcon className="size-3.5 shrink-0" aria-hidden="true" />
                <span className="sr-only">{labels.phone}: </span>
                {member.phone}
              </a>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
