import { Suspense } from "react";
import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri, Instrument_Serif } from "next/font/google";
import { RouteProgress } from "@/components/route-progress";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getLang } from "@/lib/i18n-server";
import { TEAM, TEAM_NAME } from "@/lib/team";
import "./globals.css";

// Heading font (variable: weight + width). Supports Bangla and English.
const display = Anek_Bangla({
  variable: "--font-display",
  subsets: ["latin", "bengali"],
  axes: ["wdth"],
});

// Body text font. Also supports Bangla.
const body = Hind_Siliguri({
  variable: "--font-body",
  subsets: ["latin", "bengali"],
  weight: ["400", "500", "600", "700"],
});

// An elegant serif for the "Minimal" portfolio template (names, titles, quotes). It has Latin
// letters only; Bangla text falls back to the heading font, see `--font-serif` in globals.css.
const serif = Instrument_Serif({
  variable: "--font-serif-display",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Default SEO tags. Pages can override any of these.
export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Portfolio Builder – your work, one link",
    template: "%s · Portfolio Builder",
  },
  description:
    "Build a personal portfolio with projects, skills and a blog. Pick a template, publish it, and share one link.",
  // Link previews (the image comes from app/opengraph-image.tsx).
  openGraph: { type: "website", siteName: "Portfolio Builder" },
  twitter: { card: "summary_large_image" },
  authors: TEAM.map(({ name }) => ({ name })),
  creator: `${TEAM_NAME}, University of South Asia`,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // <html lang> follows the language toggle, so screen readers pronounce Bangla correctly.
  const lang = await getLang();

  return (
    // suppressHydrationWarning: next-themes changes the class before React loads.
    <html lang={lang} suppressHydrationWarning className={`${display.variable} ${body.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          {/* The loading bar shown while moving between pages. */}
          <Suspense>
            <RouteProgress />
          </Suspense>
          <TooltipProvider>{children}</TooltipProvider>
          <Toaster richColors position="top-center" />
        </ThemeProvider>
      </body>
    </html>
  );
}
