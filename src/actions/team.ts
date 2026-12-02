/**
 * Team cards ("Meet Group A").
 *  - saveTeamProfile: save a card (student ID and phone number). The photo has its own route.
 *  - deleteTeamMember: an admin removes a member that an admin added.
 *
 * Who may do what (see lib/team-access.ts):
 *  - Admins: edit any card, add new members. No code needed.
 *  - Group members: edit an existing card with the team access code. They cannot add members.
 */
"use server";

import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { checkTeamAccess } from "@/lib/team-access";
import { NEW_MEMBER, TEAM } from "@/lib/team";
import { fieldErrors, teamProfileSchema } from "@/lib/validations";
import { TeamProfile } from "@/models/TeamProfile";

export type TeamProfileState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
};

const FIELDS = ["member", "newName", "studentId", "phone"] as const;

function refreshTeamPages() {
  revalidatePath("/");
  revalidatePath("/team/edit");
}

export async function saveTeamProfile(_previous: TeamProfileState, formData: FormData): Promise<TeamProfileState> {
  if (formData.get("website")) return { status: "success", message: "Saved." }; // honeypot: a bot filled the hidden field

  const access = await checkTeamAccess(String(formData.get("code") ?? ""));
  if (!access.allowed) {
    return access.wrongCode
      ? { status: "error", message: "Check the highlighted fields.", errors: { code: access.message } }
      : { status: "error", message: access.message };
  }
  const { isAdmin } = access;

  // FormData values can be files; always turn them into plain text first.
  const values = Object.fromEntries(FIELDS.map((field) => [field, String(formData.get(field) ?? "")]));
  const parsed = teamProfileSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };
  }

  const { studentId, phone } = parsed.data;
  let member = parsed.data.member;
  await connectDB();

  if (member === NEW_MEMBER) {
    if (!isAdmin) return { status: "error", message: "Only an admin can add a new member." };

    member = parsed.data.newName;
    if (member.length < 2) {
      return { status: "error", message: "Check the highlighted fields.", errors: { newName: "Write the new member's full name" } };
    }
    const names = [...TEAM.map((m) => m.name), ...(await TeamProfile.distinct("member"))].map((name) => name.toLowerCase());
    if (names.includes(member.toLowerCase())) {
      return { status: "error", message: "Check the highlighted fields.", errors: { newName: "Someone with this name is already in the team" } };
    }
  } else if (!TEAM.some((m) => m.name === member) && !(await TeamProfile.exists({ member }))) {
    return { status: "error", message: "Check the highlighted fields.", errors: { member: "Pick a name from the list" } };
  }

  await TeamProfile.updateOne({ member }, { $set: { studentId, phone } }, { upsert: true });

  refreshTeamPages();
  const added = parsed.data.member === NEW_MEMBER;
  return { status: "success", message: added ? `Added ${member} to the team.` : `Saved. ${member}'s card is now on the home page.` };
}

/** Removes a member an admin added. The 8 fixed members (lib/team.ts) cannot be removed. */
export async function deleteTeamMember(member: string): Promise<TeamProfileState> {
  await requireAdmin();

  // Arguments of a Server Action come from the browser: make sure it is plain text.
  if (typeof member !== "string" || TEAM.some((m) => m.name === member)) {
    return { status: "error", message: "Only members that an admin added can be removed." };
  }

  await connectDB();
  await TeamProfile.deleteOne({ member });
  refreshTeamPages();
  return { status: "success", message: `Removed ${member} from the team.` };
}
