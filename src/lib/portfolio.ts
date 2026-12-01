/**
 * Server helpers for reading portfolios from MongoDB.
 */
import "server-only";
import { cache } from "react";
import { connectDB } from "./db";
import { DEFAULT_ACCENT, RESERVED_USERNAMES, SECTION_KEYS, type SectionKey } from "./portfolio-config";
import type { PortfolioContent } from "./validations";
import { Portfolio, type PortfolioDoc } from "@/models/Portfolio";

/** A portfolio as plain data: safe to pass from the server to the browser. */
export type PortfolioData = PortfolioContent & {
  userId: string;
  username: string;
  status: "draft" | "published";
  isPrivate: boolean;
  testimonialToken: string;
};

/** Visible to everyone = published AND not private. */
export function isPortfolioPublic(portfolio: Pick<PortfolioData, "status" | "isPrivate">) {
  return portfolio.status === "published" && !portfolio.isPrivate;
}

/**
 * Makes sure every section appears exactly once.
 * (If we add a new section later, old portfolios get it at the end.)
 */
export function normalizeSections(sections: { key?: string | null; visible?: boolean | null }[] = []) {
  const result: { key: SectionKey; visible: boolean }[] = [];
  for (const s of sections) {
    const key = s.key as SectionKey;
    if (SECTION_KEYS.includes(key) && !result.some((r) => r.key === key)) {
      result.push({ key, visible: s.visible !== false });
    }
  }
  for (const key of SECTION_KEYS) {
    if (!result.some((r) => r.key === key)) result.push({ key, visible: true });
  }
  return result;
}

/** MongoDB document → plain object with no ObjectIds, Dates or nulls. */
export function toPortfolioData(doc: PortfolioDoc): PortfolioData {
  const s = (value: string | null | undefined) => value ?? "";

  return {
    userId: doc.userId,
    username: doc.username,
    status: doc.status === "published" ? "published" : "draft",
    isPrivate: Boolean(doc.isPrivate),
    testimonialToken: s(doc.testimonialToken),
    template: doc.template ?? "minimal",
    theme: doc.theme ?? "light",
    accentColor: doc.accentColor ?? DEFAULT_ACCENT,
    language: doc.language === "bn" ? "bn" : "en",
    profile: {
      name: s(doc.profile?.name),
      headline: s(doc.profile?.headline),
      bio: s(doc.profile?.bio),
      avatarUrl: s(doc.profile?.avatarUrl),
      location: s(doc.profile?.location),
      email: s(doc.profile?.email),
      phone: s(doc.profile?.phone),
    },
    skills: [...(doc.skills ?? [])],
    experience: (doc.experience ?? []).map((e) => ({
      id: s(e.id),
      role: s(e.role),
      company: s(e.company),
      start: s(e.start),
      end: s(e.end),
      description: s(e.description),
    })),
    education: (doc.education ?? []).map((e) => ({
      id: s(e.id),
      school: s(e.school),
      degree: s(e.degree),
      start: s(e.start),
      end: s(e.end),
      description: s(e.description),
    })),
    projects: (doc.projects ?? []).map((p) => ({
      id: s(p.id),
      title: s(p.title),
      description: s(p.description),
      imageUrl: s(p.imageUrl),
      tags: [...(p.tags ?? [])],
      liveUrl: s(p.liveUrl),
      repoUrl: s(p.repoUrl),
    })),
    certificates: (doc.certificates ?? []).map((c) => ({
      id: s(c.id),
      title: s(c.title),
      issuer: s(c.issuer),
      year: s(c.year),
      url: s(c.url),
    })),
    socials: {
      github: s(doc.socials?.github),
      linkedin: s(doc.socials?.linkedin),
      twitter: s(doc.socials?.twitter),
      facebook: s(doc.socials?.facebook),
      website: s(doc.socials?.website),
    },
    sections: normalizeSections(doc.sections),
  };
}

/** "Rahmat Ali!" → "rahmat-ali" */
function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // remove accents
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 24) // cut first, THEN trim dashes, so it never ends with "-"
    .replace(/^-+|-+$/g, "");
}

/** Finds a free username, adding random digits if the name is taken. */
async function makeUniqueUsername(name: string, email: string) {
  let base = slugify(name);
  if (base.length < 3) base = slugify(email.split("@")[0]);
  if (base.length < 3) base = "user";

  let candidate = base;
  for (let attempt = 0; attempt < 10; attempt++) {
    const taken = RESERVED_USERNAMES.includes(candidate) || (await Portfolio.exists({ username: candidate }));
    if (!taken) return candidate;
    candidate = `${base}-${Math.floor(1000 + Math.random() * 9000)}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

/**
 * Returns the user's portfolio. The first time, it creates one
 * with the name, email and photo from their account.
 */
export async function getOrCreatePortfolio(user: { id: string; name: string; email: string; image?: string | null }) {
  await connectDB();

  const existing = await Portfolio.findOne({ userId: user.id }).lean<PortfolioDoc>();
  if (existing) return toPortfolioData(existing);

  // Two requests can arrive at the same moment (e.g. two open tabs). The
  // unique indexes then reject the second insert with error 11000; in that
  // case we load the portfolio the first request created, or try a new username.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const created = await Portfolio.create({
        userId: user.id,
        username: await makeUniqueUsername(user.name, user.email),
        profile: { name: user.name.slice(0, 60), email: user.email, avatarUrl: user.image ?? "" },
      });
      return toPortfolioData(created.toObject());
    } catch (error) {
      if ((error as { code?: number }).code !== 11000) throw error;
      const raced = await Portfolio.findOne({ userId: user.id }).lean<PortfolioDoc>();
      if (raced) return toPortfolioData(raced);
    }
  }
  throw new Error("Could not create a portfolio. Please reload the page.");
}

/**
 * For the public page /u/[username]. Returns null when not found.
 * `cache` = the page and its metadata share ONE database read per request.
 */
export const findPortfolioByUsername = cache(async (username: string) => {
  await connectDB();
  const doc = await Portfolio.findOne({ username: username.toLowerCase() }).lean<PortfolioDoc>();
  return doc ? toPortfolioData(doc) : null;
});
