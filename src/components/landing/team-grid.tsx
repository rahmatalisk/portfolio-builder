/**
 * "Meet Group A": one card per member. A member who has a role and a list of
 * work (see lib/team.ts) also shows what they built; otherwise only the name.
 * Each avatar gets its own colour (by position), so the row is not all one green.
 */
import { CheckIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { initials, type TeamMember } from "@/lib/team";
import { cn } from "@/lib/utils";

// The same colours as the portfolio accent presets.
const AVATARS = [
  "from-[#1e5a44] to-[#3e9b74]",
  "from-[#4338ca] to-[#818cf8]",
  "from-[#0e7c7b] to-[#5ec4b6]",
  "from-[#b45309] to-[#e9a23b]",
  "from-[#7e3af2] to-[#b48cff]",
  "from-[#c8363b] to-[#ee7f83]",
];

export function TeamGrid({ members, lang }: { members: TeamMember[]; lang: Lang }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((member, i) => {
        const role = member.role?.[lang];
        const work = member.work?.[lang] ?? [];

        return (
          <li
            key={member.name}
            className="reveal group flex flex-col gap-4 rounded-2xl border bg-background p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-[0_24px_40px_-28px_rgb(16_36_29/0.55)]"
            style={{ "--order": i % 4 } as React.CSSProperties}
          >
            <div className="flex items-center gap-3.5">
              <span
                className={cn(
                  "flex size-14 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br font-heading text-lg font-semibold text-white shadow-[0_12px_20px_-12px_rgb(0_0_0/0.55)] transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3",
                  AVATARS[i % AVATARS.length],
                )}
                aria-hidden="true"
              >
                {initials(member.name)}
              </span>
              <div className="min-w-0">
                <p className="leading-snug font-semibold" lang="en">
                  {member.name}
                </p>
                {role && <p className="mt-0.5 text-sm text-primary">{role}</p>}
              </div>
            </div>

            {work.length > 0 && (
              <ul className="grid gap-2 border-t pt-3 text-sm text-muted-foreground">
                {work.map((item) => (
                  <li key={item} className="flex gap-2">
                    <CheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}
