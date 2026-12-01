import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // NOTE: We do NOT turn on `cacheComponents` here.
  // Without it, any page that reads cookies/headers (e.g. the logged-in
  // dashboard) is simply rendered on every request. That keeps the data
  // flow easy to follow for a student project.

  // Tailwind CSS v4 loader for Turbopack (added by create-next-app).
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  // Security headers sent with every page.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" }, // don't guess file types
          { key: "X-Frame-Options", value: "DENY" }, // no embedding our pages in other sites (clickjacking)
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" }, // send only our domain to other sites
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" }, // we never need these
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }, // HTTPS only
        ],
      },
    ];
  },

  // Allow <Image> to load pictures from these outside websites.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "res.cloudinary.com" }, // uploaded images
      { protocol: "https", hostname: "avatars.githubusercontent.com" }, // GitHub avatars
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google avatars
    ],
  },
};

export default nextConfig;
