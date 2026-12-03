/**
 * The team as the website shows it: the base list (lib/team.ts) with whatever
 * was saved at /dashboard/team/edit laid on top, followed by anyone an admin added.
 *
 * The home page must never break because of this, so a slow or failing
 * database simply gives the base list (names and known student IDs).
 */
import "server-only";
import { connectDB } from "./db";
import { safePhoto, TEAM, type TeamMember } from "./team";
import { TeamProfile, type TeamProfileDoc } from "@/models/TeamProfile";

const GIVE_UP_AFTER_MS = 2_500;

/** A base member (or a bare one made from the saved name) with the saved details on top. */
function withProfile(base: TeamMember, doc: TeamProfileDoc | undefined): TeamMember {
  if (!doc) return base;
  return {
    ...base,
    studentId: doc.studentId || base.studentId,
    phone: doc.phone || undefined,
    photo: safePhoto(doc.photo),
  };
}

async function load(): Promise<TeamMember[]> {
  await connectDB();
  const docs = await TeamProfile.find().sort({ createdAt: 1 }).lean<TeamProfileDoc[]>();
  const saved = new Map(docs.map((doc) => [doc.member, doc]));
  const baseNames = new Set(TEAM.map((member) => member.name));

  // The fixed members first, then the ones an admin added (oldest first).
  const added = docs
    .filter((doc) => !baseNames.has(doc.member))
    .map((doc) => withProfile({ name: doc.member, studentId: "" }, doc));
  return [...TEAM.map((base) => withProfile(base, saved.get(base.name))), ...added];
}

/** Everyone on the team, in order, with their saved details. */
export async function getTeam(): Promise<TeamMember[]> {
  try {
    return await Promise.race([
      load(),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out")), GIVE_UP_AFTER_MS)),
    ]);
  } catch (error) {
    console.error("[team]", error);
    return TEAM;
  }
}
