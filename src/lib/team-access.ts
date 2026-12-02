/**
 * Who may change the team cards ("Meet Group A"). Used by the save action
 * (actions/team.ts) and the photo upload route (api/team/photo/route.ts).
 *
 *  - An admin (logged in with the admin role) may always, no code needed.
 *  - Anyone else must type the team access code (TEAM_ACCESS_CODE in .env.local).
 *    Every try counts toward a limit per visitor, so the code cannot be guessed.
 *
 * This is checked on the server for every call. The form only HIDES things from
 * people who are not admins; that alone would not be security.
 */
import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";
import { headers } from "next/headers";
import { rateLimit } from "./rate-limit";
import { getClientIp, hashIp } from "./request";
import { getSession } from "./session";

export type TeamAccess =
  | { allowed: true; isAdmin: boolean }
  | { allowed: false; status: 403 | 429 | 503; message: string; wrongCode?: boolean };

/** Compares two secrets in constant time (hashing first makes both the same length). */
function sameSecret(a: string, b: string) {
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

export async function checkTeamAccess(code: string): Promise<TeamAccess> {
  if ((await getSession())?.user.role === "admin") return { allowed: true, isAdmin: true };

  const expected = process.env.TEAM_ACCESS_CODE;
  if (!expected) {
    // Visitors can read this message, so it does not talk about settings. The setup is in .env.example and the README.
    return { allowed: false, status: 503, message: "Editing team cards is switched off for now. Ask the site admin." };
  }

  // Count every try (40 an hour per visitor is plenty for 8 people, too few to guess a code).
  const limit = await rateLimit(`team:${hashIp(getClientIp(await headers()))}`, 40, 60 * 60);
  if (!limit.ok) return { allowed: false, status: 429, message: "Too many tries. Please wait an hour and try again." };

  if (!sameSecret(code, expected)) return { allowed: false, status: 403, message: "That access code is not right", wrongCode: true };
  return { allowed: true, isAdmin: false };
}
