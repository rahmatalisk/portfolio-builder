/**
 * /sitemap.xml – tells search engines which pages exist.
 * Lists the landing page and every PUBLIC portfolio.
 */
import type { MetadataRoute } from "next";
import { authDb, connectDB } from "@/lib/db";
import { Portfolio } from "@/models/Portfolio";

// Build the list on each request (portfolios change all the time).
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const pages: MetadataRoute.Sitemap = [{ url: appUrl, changeFrequency: "weekly", priority: 1 }];

  try {
    await connectDB();
    // Banned users' portfolios are hidden, so leave them out.
    const bannedIds = (await authDb.collection("user").find({ banned: true }, { projection: { _id: 1 } }).toArray()).map(
      (u) => u._id.toString(),
    );
    const portfolios = await Portfolio.find(
      { status: "published", isPrivate: false, userId: { $nin: bannedIds } },
      { username: 1, updatedAt: 1 },
    )
      .limit(5000)
      .lean<{ username: string; updatedAt?: Date }[]>();

    for (const p of portfolios) {
      pages.push({
        url: `${appUrl}/u/${p.username}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  } catch (error) {
    // If the database is down, still return the landing page.
    console.error("[sitemap]", error);
  }

  return pages;
}
