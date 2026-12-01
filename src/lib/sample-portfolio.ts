/**
 * Demo portfolio shown on the landing page (hero preview + template gallery).
 * It is the project author's own example, so the landing page shows real
 * content instead of "Lorem ipsum".
 */
import { DEFAULT_SECTIONS } from "./portfolio-config";
import type { PortfolioContent } from "./validations";

export const SAMPLE_PORTFOLIO: PortfolioContent = {
  profile: {
    name: "Rahmat Ali",
    headline: "CSE student at University of South Asia, building fast, friendly web apps",
    bio:
      "I am a Computer Science and Engineering student at University of South Asia in Dhaka. I enjoy turning everyday problems around campus into small, useful web apps.\n\nRight now I am looking for a frontend or full-stack internship.",
    avatarUrl: "",
    location: "Dhaka, Bangladesh",
    email: "rahmat@example.com",
    phone: "",
  },
  skills: ["React", "Next.js", "TypeScript", "Node.js", "MongoDB", "Tailwind CSS"],
  experience: [
    {
      id: "exp-1",
      role: "Web team lead",
      company: "USA Computer Club",
      start: "2025",
      end: "Present",
      description: "Lead a team of four that builds and runs the club's event website.",
    },
  ],
  education: [
    {
      id: "edu-1",
      degree: "BSc in Computer Science and Engineering",
      school: "University of South Asia",
      start: "2022",
      end: "2026",
      description: "Final-year project: Portfolio Builder.",
    },
  ],
  projects: [
    {
      id: "pr-1",
      title: "Portfolio Builder",
      description: "This app. Students build a portfolio, publish it and share one link.",
      imageUrl: "",
      tags: ["Next.js", "MongoDB", "Tailwind CSS"],
      liveUrl: "",
      repoUrl: "",
    },
    {
      id: "pr-2",
      title: "Campus Bus Tracker",
      description: "Live bus locations for students travelling to campus.",
      imageUrl: "",
      tags: ["React", "Socket.io"],
      liveUrl: "",
      repoUrl: "",
    },
    {
      id: "pr-3",
      title: "Pocket Budget",
      description: "Expense tracker with Bangla support.",
      imageUrl: "",
      tags: ["React Native"],
      liveUrl: "",
      repoUrl: "",
    },
  ],
  certificates: [],
  socials: { github: "https://github.com", linkedin: "https://linkedin.com", twitter: "", facebook: "", website: "" },
  sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
  template: "minimal",
  theme: "light",
  accentColor: "#1E5A44",
  language: "en",
};
