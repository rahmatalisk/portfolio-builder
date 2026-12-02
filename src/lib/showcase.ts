/**
 * Portfolios shown as cards on the home page.
 *
 * The same rule as the sitemap: published, not private, owner not banned.
 * (Nobody sees anything on the home page that they could not open at /u/name.)
 *
 * The home page must never wait for or break because of this list, so:
 *  - a slow or failing database gives an empty list after a short wait,
 *  - a good answer is kept for a minute, so busy times do not hit the database.
 */
import "server-only";
import { authDb, connectDB } from "./db";
import { toPortfolioData, type PortfolioData } from "./portfolio";
import { Portfolio, type PortfolioDoc } from "@/models/Portfolio";

const KEEP_FOR_MS = 60_000;
const GIVE_UP_AFTER_MS = 2_500;

let kept: { at: number; limit: number; portfolios: PortfolioData[] } | null = null;

async function load(limit: number) {
  await connectDB();
  const bannedIds = (await authDb.collection("user").find({ banned: true }, { projection: { _id: 1 } }).toArray()).map((user) =>
    user._id.toString(),
  );

  const docs = await Portfolio.find({
    status: "published",
    isPrivate: false,
    userId: { $nin: bannedIds },
    "profile.name": { $exists: true, $nin: ["", null] },
  })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean<PortfolioDoc[]>();

  return docs.map(toPortfolioData);
}

/** The newest public portfolios, newest first. Empty when the database is not available. */
export async function getShowcasePortfolios(limit = 9): Promise<PortfolioData[]> {
  if (kept && kept.limit === limit && Date.now() - kept.at < KEEP_FOR_MS) return kept.portfolios;

  try {
    const portfolios = await Promise.race([
      load(limit),
      new Promise<never>((_, reject) => setTimeout(() => reject(new Error("timed out")), GIVE_UP_AFTER_MS)),
    ]);
    kept = { at: Date.now(), limit, portfolios };
    return portfolios;
  } catch (error) {
    // Show the last good list (even an old one) rather than an empty section.
    console.error("[showcase]", error);
    return kept?.limit === limit ? kept.portfolios : [];
  }
}
