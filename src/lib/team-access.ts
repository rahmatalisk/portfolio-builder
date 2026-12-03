/**
 * Who may change the team cards ("Meet Group A"): admins only.
 * Used by the save action (actions/team.ts) and the photo upload route (api/team/photo/route.ts).
 *
 * This is checked on the server for every call. The pages only HIDE the buttons from
 * people who are not admins; that alone would not be security.
 */
import "server-only";
import { getSession } from "./session";

export type TeamAccess = { allowed: true } | { allowed: false; status: 401 | 403; message: string };

export async function checkTeamAccess(): Promise<TeamAccess> {
  const session = await getSession();
  if (!session) return { allowed: false, status: 401, message: "Log in as an admin to change the team." };
  if (session.user.role !== "admin") return { allowed: false, status: 403, message: "Only admins can change the team." };
  return { allowed: true };
}
