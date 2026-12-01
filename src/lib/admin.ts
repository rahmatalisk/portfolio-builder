/**
 * Totals for the admin panel.
 */
import "server-only";
import { authDb, connectDB } from "./db";
import { AnalyticsEvent } from "@/models/AnalyticsEvent";
import { Message } from "@/models/Message";
import { Portfolio } from "@/models/Portfolio";
import { Post } from "@/models/Post";

/**
 * Which outside services are set up? Only says yes/no – never shows a key.
 * Handy right after deploying: a "no" here explains a broken feature.
 */
export function getServiceStatus() {
  const env = process.env;
  const has = (...keys: string[]) => keys.every((k) => Boolean(env[k]));
  const appUrl = env.NEXT_PUBLIC_APP_URL ?? "";

  return [
    { name: "Auth secret", ok: has("BETTER_AUTH_SECRET"), note: "BETTER_AUTH_SECRET", required: true },
    {
      name: "Auth URL matches site URL",
      ok: Boolean(appUrl) && (env.BETTER_AUTH_URL ?? appUrl) === appUrl,
      note: "BETTER_AUTH_URL = NEXT_PUBLIC_APP_URL",
      required: true,
    },
    {
      name: "Emails (Gmail or Resend)",
      ok: has("GMAIL_USER", "GMAIL_APP_PASSWORD") || has("RESEND_API_KEY"),
      note: "required live: sign-up needs the verification email",
      required: true,
    },
    {
      name: "Image upload (Cloudinary)",
      ok: has("CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"),
      note: "CLOUDINARY_*",
      required: false,
    },
    { name: "AI helper (Gemini)", ok: has("GEMINI_API_KEY"), note: env.GEMINI_MODEL || "gemini-3.5-flash-lite", required: false },
    { name: "Google login", ok: has("GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"), note: "GOOGLE_CLIENT_*", required: false },
    { name: "GitHub login", ok: has("GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"), note: "GITHUB_CLIENT_*", required: false },
    { name: "GitHub token", ok: has("GITHUB_TOKEN"), note: "optional, raises the import limit", required: false },
  ];
}

export async function getAdminStats() {
  await connectDB();
  const users = authDb.collection("user");
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [totalUsers, verified, banned, portfolios, published, messages, posts, views] = await Promise.all([
    users.countDocuments(),
    users.countDocuments({ emailVerified: true }),
    users.countDocuments({ banned: true }),
    Portfolio.countDocuments(),
    Portfolio.countDocuments({ status: "published", isPrivate: false }),
    Message.countDocuments(),
    Post.countDocuments({ published: true }),
    AnalyticsEvent.countDocuments({ type: "view", createdAt: { $gte: thirtyDaysAgo } }),
  ]);

  return [
    { label: "Users", value: totalUsers, note: `${verified} verified` },
    { label: "Banned", value: banned, note: "cannot log in" },
    { label: "Portfolios", value: portfolios, note: `${published} public` },
    { label: "Page views", value: views, note: "last 30 days" },
    { label: "Messages", value: messages, note: "contact forms" },
    { label: "Blog posts", value: posts, note: "published" },
  ];
}
