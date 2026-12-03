/**
 * /dashboard/team/edit – where an admin fills in the "Meet Group A" cards (student ID, phone
 * number and profile photo) and adds or removes members.
 * Admins only: requireAdmin() sends everybody else back to their dashboard, and the
 * save action and the photo route check the role again.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeftIcon, PencilLineIcon } from "lucide-react";
import { PageHeader, Panel } from "@/components/dashboard/ui";
import { TeamProfileForm, type TeamFormMember } from "@/components/team-profile-form";
import { requireAdmin } from "@/lib/session";
import { NEW_MEMBER } from "@/lib/team";
import { getTeam } from "@/lib/team-profiles";

export const metadata: Metadata = { title: "Edit the team" };

// Always show the latest saved details.
export const dynamic = "force-dynamic";

export default async function TeamEditPage({ searchParams }: PageProps<"/dashboard/team/edit">) {
  await requireAdmin();
  const [team, query] = await Promise.all([getTeam(), searchParams]);

  const members: TeamFormMember[] = team.map((member) => ({
    name: member.name,
    studentId: member.studentId,
    phone: member.phone ?? "",
    photo: member.photo ?? "",
  }));

  // ?member=Rahmat%20Ali opens that card (the pencils on the team cards use this).
  const wanted = typeof query.member === "string" ? query.member : "";
  const initialMember = members.some((member) => member.name === wanted) || wanted === NEW_MEMBER ? wanted : "";

  return (
    <div className="mx-auto grid grid-cols-1 max-w-2xl gap-6 sm:gap-8">
      <Link
        href="/dashboard/team"
        className="inline-flex h-9 w-fit items-center gap-1.5 rounded-full border bg-card px-3.5 text-sm text-muted-foreground shadow-xs transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" /> Team
      </Link>

      <PageHeader
        icon={PencilLineIcon}
        eyebrow="Team"
        title="Add or edit the team"
        description="Pick a member to edit their card, or add a new member. The student ID and phone number will be public."
      />

      <Panel>
        <TeamProfileForm members={members} initialMember={initialMember} />
      </Panel>
    </div>
  );
}
