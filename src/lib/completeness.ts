/**
 * Portfolio completeness score (0–100) with tips.
 *
 * Each check is worth some points; the score is the sum of earned points.
 * A plain function with no database access, so it runs in the dashboard
 * (server) AND live in the editor (browser) as you type.
 */
import type { PortfolioContent } from "./validations";

export type EditorTab = "profile" | "skills" | "projects" | "education" | "design";

type Check = {
  key: string;
  label: string; // what is done, shown with a tick
  tip: string; // what to do, shown when not done
  points: number; // maximum points
  earned: number; // points earned so far
  tab: EditorTab | null; // where to fix it in the editor
};

export function getCompleteness(data: PortfolioContent, status: "draft" | "published") {
  const { profile, socials } = data;
  const projectCount = Math.min(data.projects.length, 3);
  const socialCount = Object.values(socials).filter(Boolean).length;

  // [key, label, tip, points, earned (0..points), tab]
  const checks: Check[] = [
    {
      key: "photo",
      label: "Profile photo",
      tip: "Add a profile photo. A friendly face builds trust.",
      points: 10,
      earned: profile.avatarUrl ? 10 : 0,
      tab: "profile",
    },
    {
      key: "headline",
      label: "Headline",
      tip: "Write a one-line headline, e.g. “CSE student building web apps”.",
      points: 10,
      earned: profile.headline.trim() ? 10 : 0,
      tab: "profile",
    },
    {
      key: "bio",
      label: "Bio",
      tip: "Write a bio of at least 100 characters. The AI helper can draft one.",
      points: 15,
      earned: profile.bio.trim().length >= 100 ? 15 : 0,
      tab: "profile",
    },
    {
      key: "skills",
      label: "5+ skills",
      tip: "Add at least 5 skills.",
      points: 10,
      earned: data.skills.length >= 5 ? 10 : 0,
      tab: "skills",
    },
    {
      key: "projects",
      label: "3+ projects",
      tip: `Add ${3 - projectCount} more project${3 - projectCount === 1 ? "" : "s"}. Import them from GitHub in one click.`,
      points: 20,
      earned: Math.round((projectCount / 3) * 20), // partial points per project
      tab: "projects",
    },
    {
      key: "screenshot",
      label: "Project screenshot",
      tip: "Add a screenshot to at least one project.",
      points: 5,
      earned: data.projects.some((p) => p.imageUrl) ? 5 : 0,
      tab: "projects",
    },
    {
      key: "background",
      label: "Education or experience",
      tip: "Add your education or any experience. Clubs and internships count.",
      points: 10,
      earned: data.education.length + data.experience.length > 0 ? 10 : 0,
      tab: "education",
    },
    {
      key: "socials",
      label: "2+ social links",
      tip: "Add at least 2 social links, like GitHub and LinkedIn.",
      points: 10,
      earned: socialCount >= 2 ? 10 : socialCount === 1 ? 5 : 0,
      tab: "profile",
    },
    {
      key: "email",
      label: "Public email",
      tip: "Add a public email so recruiters can reach you.",
      points: 5,
      earned: profile.email ? 5 : 0,
      tab: "profile",
    },
    {
      key: "published",
      label: "Published",
      tip: "Publish your portfolio so people can see it.",
      points: 5,
      earned: status === "published" ? 5 : 0,
      tab: null,
    },
  ];

  const score = checks.reduce((sum, c) => sum + c.earned, 0);

  // Unfinished checks, biggest win first.
  const tips = checks
    .filter((c) => c.earned < c.points)
    .sort((a, b) => b.points - b.earned - (a.points - a.earned));

  return { score, checks, tips };
}
