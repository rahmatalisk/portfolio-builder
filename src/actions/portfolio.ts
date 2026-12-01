/**
 * Server Actions for the portfolio.
 * The editor calls these like normal functions; they run on the server.
 * Every action checks the session and validates input with Zod first.
 */
"use server";

import { connectDB } from "@/lib/db";
import { normalizeSections } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { fieldErrors, portfolioContentSchema, portfolioSettingsSchema } from "@/lib/validations";
import { Portfolio } from "@/models/Portfolio";

export type ActionResult = { ok: true } | { ok: false; message: string; errors?: Record<string, string> };

/** Saves everything from the editor (profile, lists, sections, design). */
export async function savePortfolio(input: unknown): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = portfolioContentSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Some fields need fixing.", errors: fieldErrors(parsed.error) };
  }

  await connectDB();
  await Portfolio.updateOne(
    { userId: user.id }, // users can only ever change their OWN portfolio
    { $set: { ...parsed.data, sections: normalizeSections(parsed.data.sections) } },
  );
  return { ok: true };
}

/** Draft ↔ Published. */
export async function setPublished(published: boolean): Promise<ActionResult> {
  const user = await requireUser();
  await connectDB();
  await Portfolio.updateOne({ userId: user.id }, { $set: { status: published ? "published" : "draft" } });
  return { ok: true };
}

/** Username and private option (settings page). */
export async function updatePortfolioSettings(input: unknown): Promise<ActionResult> {
  const user = await requireUser();

  const parsed = portfolioSettingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Check the highlighted field.", errors: fieldErrors(parsed.error) };
  }

  await connectDB();
  const { username, isPrivate } = parsed.data;

  // Is the username used by SOMEONE ELSE?
  const taken = await Portfolio.exists({ username, userId: { $ne: user.id } });
  if (taken) {
    return { ok: false, message: "That username is taken.", errors: { username: "That username is taken." } };
  }

  try {
    await Portfolio.updateOne({ userId: user.id }, { $set: { username, isPrivate } });
  } catch (error) {
    // Someone took the same username a moment ago (unique index error).
    if ((error as { code?: number }).code === 11000) {
      return { ok: false, message: "That username is taken.", errors: { username: "That username is taken." } };
    }
    throw error;
  }
  return { ok: true };
}
