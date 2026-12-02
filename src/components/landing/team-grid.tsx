/**
 * "Meet Group A": one card per member. A member who has a role and a list of
 * work (see lib/team.ts) also shows what they built; otherwise only the name.
 */
import { CheckIcon } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { initials, type TeamMember } from "@/lib/team";

export function TeamGrid({ members, lang }: { members: TeamMember[]; lang: Lang }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {members.map((member, i) => {
        const role = member.role?.[lang];
        const work = member.work?.[lang] ?? [];

        return (
          <li
            key={member.name}
            className="reveal flex flex-col gap-4 rounded-2xl border bg-card p-4 transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg"
            style={{ "--order": i % 4 } as React.CSSProperties}
          >
            <div className="flex items-center gap-3">
              <span
                className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 font-heading font-semibold text-primary"
                aria-hidden="true"
              >
                {initials(member.name)}
              </span>
              <div className="min-w-0">
                <p className="font-medium" lang="en">
                  {member.name}
                </p>
                {role && <p className="text-sm text-primary">{role}</p>}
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
