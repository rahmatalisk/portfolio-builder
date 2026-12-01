/**
 * /robots.txt – which pages search engines may visit.
 * Private areas are excluded; public portfolios are allowed.
 */
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api"] },
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
