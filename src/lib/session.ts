/**
 * Helpers to read the logged-in user on the SERVER
 * (Server Components, Server Actions, Route Handlers).
 */
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

/**
 * Returns the current session, or null when nobody is logged in.
 * `cache` makes sure we only ask the database once per request,
 * even if several components call getSession().
 */
export const getSession = cache(async () => {
  return auth.api.getSession({ headers: await headers() });
});

/** Use in pages that need a logged-in user. Sends guests to /login. */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}

/** Use in admin pages. Normal users are sent back to their dashboard. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
