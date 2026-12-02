/**
 * /team/edit – where the "Meet Group A" cards are filled in (student ID, phone number and
 * profile photo).
 *  - Admins: edit any card and add new members, no code needed (the home page
 *    shows them an "Add / edit team" button that leads here).
 *  - Group members: pick their own name and type the team access code.
 * The checks that matter happen in actions/team.ts.
 */
import type { Metadata } from "next";
import { TeamProfileForm, type TeamFormMember } from "@/components/team-profile-form";
import { Logo } from "@/components/logo";
import { NEW_MEMBER } from "@/lib/team";
import { getTeam } from "@/lib/team-profiles";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "Edit the team",
  robots: { index: false, follow: false }, // a tool for the group, not for search engines
};

// Always show the latest saved details.
export const dynamic = "force-dynamic";

export default async function TeamEditPage({ searchParams }: PageProps<"/team/edit">) {
  const [team, session, query] = await Promise.all([getTeam(), getSession(), searchParams]);
  const isAdmin = session?.user.role === "admin";

  const members: TeamFormMember[] = team.map((member) => ({
    name: member.name,
    studentId: member.studentId,
    phone: member.phone ?? "",
    photo: member.photo ?? "",
  }));

  // /team/edit?member=Rahmat%20Ali opens that card (the home page's "Edit" links use this).
  const wanted = typeof query.member === "string" ? query.member : "";
  const initialMember = members.some((member) => member.name === wanted) ? wanted : isAdmin && wanted === NEW_MEMBER ? NEW_MEMBER : "";

  return (
    <div className="min-h-dvh px-6 py-8">
      <Logo />
      <main className="mx-auto grid max-w-2xl gap-8 py-12">
        <header className="grid gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{isAdmin ? "Add or edit the team" : "Fill in your team card"}</h1>
          <p className="text-muted-foreground">
            {isAdmin
              ? "You are signed in as an admin, so no access code is needed. Pick a member to edit their card, or add a new member."
              : "For Group A members. Pick your name, add your student ID, phone number and a profile photo, and it shows on the home page."}{" "}
            The student ID and phone number will be public.
          </p>
        </header>
        <TeamProfileForm
          members={members}
          isAdmin={isAdmin}
          codeConfigured={Boolean(process.env.TEAM_ACCESS_CODE)}
          initialMember={initialMember}
        />
      </main>
    </div>
  );
}
