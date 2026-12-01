/**
 * Admin actions. Each one:
 *  1. checks the caller is an admin (requireAdmin),
 *  2. checks the argument really is the id of an existing account,
 *  3. refuses to act on the admin's own account,
 *  4. calls Better Auth's admin plugin, which checks the admin role AGAIN.
 * Banning also logs the user out everywhere and hides their portfolio.
 */
"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/session";
import { deleteUserData } from "@/lib/user-data";
import { findUserById } from "@/lib/users";

type Result = { ok: true } | { ok: false; message: string };

async function guard(userId: string): Promise<Result | null> {
  const admin = await requireAdmin();
  // Arguments come from the browser and could be an object such as { "$ne": "" },
  // which would match EVERY user in a database query. Accept only a real id.
  if (typeof userId !== "string" || !(await findUserById(userId))) {
    return { ok: false, message: "User not found." };
  }
  if (admin.id === userId) return { ok: false, message: "You cannot change your own account here." };
  return null;
}

export async function banUser(userId: string, reason: string): Promise<Result> {
  const blocked = await guard(userId);
  if (blocked) return blocked;
  await auth.api.banUser({
    body: { userId, banReason: String(reason ?? "").trim().slice(0, 200) || "Spam" },
    headers: await headers(),
  });
  revalidatePath("/admin");
  return { ok: true };
}

export async function unbanUser(userId: string): Promise<Result> {
  const blocked = await guard(userId);
  if (blocked) return blocked;
  await auth.api.unbanUser({ body: { userId }, headers: await headers() });
  revalidatePath("/admin");
  return { ok: true };
}

export async function setUserRole(userId: string, role: "user" | "admin"): Promise<Result> {
  const blocked = await guard(userId);
  if (blocked) return blocked;
  if (role !== "user" && role !== "admin") return { ok: false, message: "Unknown role." };
  await auth.api.setRole({ body: { userId, role }, headers: await headers() });
  revalidatePath("/admin");
  return { ok: true };
}

/** Deletes the account AND everything it owns. Cannot be undone. */
export async function deleteUser(userId: string): Promise<Result> {
  const blocked = await guard(userId);
  if (blocked) return blocked;

  await deleteUserData(userId); // portfolio, posts, messages, testimonials, analytics, AI usage
  await auth.api.removeUser({ body: { userId }, headers: await headers() }); // user, sessions, accounts
  revalidatePath("/admin");
  return { ok: true };
}
