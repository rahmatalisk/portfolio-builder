/**
 * Constants shared by the editor (browser) and the server.
 * No secrets here: this file is safe to import anywhere.
 */

/** Every section a portfolio can show, in the default order. */
export const SECTION_KEYS = [
  "about",
  "skills",
  "experience",
  "projects",
  "education",
  "certificates",
  "testimonials",
  "blog",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

/** English names used in the editor. Public pages use lib/i18n.ts instead. */
export const SECTION_LABELS: Record<SectionKey, string> = {
  about: "About",
  skills: "Skills",
  experience: "Experience",
  projects: "Projects",
  education: "Education",
  certificates: "Certificates",
  testimonials: "Testimonials",
  blog: "Blog",
  contact: "Contact",
};

export const DEFAULT_SECTIONS = SECTION_KEYS.map((key) => ({ key, visible: true }));

export const TEMPLATES = ["minimal", "modern", "creative"] as const;
export type TemplateId = (typeof TEMPLATES)[number];

export const TEMPLATE_INFO: Record<TemplateId, { name: string; description: string }> = {
  minimal: { name: "Minimal", description: "Editorial: a big serif name, a framed portrait and an index of projects." },
  modern: { name: "Modern", description: "Frosted glass header, aurora hero, stat bar and a details card." },
  creative: { name: "Creative", description: "Huge stretched name, sliding skills strip and a bold footer." },
};

export const THEMES = ["light", "dark"] as const;
export type PortfolioTheme = (typeof THEMES)[number];

/** Ready-made accent colours. Users can also pick any custom colour. */
export const ACCENT_PRESETS = [
  { name: "Moss", value: "#1E5A44" },
  { name: "Indigo", value: "#4338CA" },
  { name: "Red", value: "#C8363B" },
  { name: "Teal", value: "#0E7C7B" },
  { name: "Plum", value: "#7E3AF2" },
  { name: "Amber", value: "#B45309" },
  { name: "Slate", value: "#334155" },
];

export const DEFAULT_ACCENT = ACCENT_PRESETS[0].value;

/**
 * Images may only come from these websites:
 * Cloudinary (our uploads) and Google/GitHub (profile photos from social login).
 */
export const ALLOWED_IMAGE_HOSTS = ["res.cloudinary.com", "lh3.googleusercontent.com", "avatars.githubusercontent.com"];

/** Usernames that would clash with our own pages or look official. */
export const RESERVED_USERNAMES = ["admin", "api", "dashboard", "login", "signup", "settings", "u", "blog", "support", "help"];

/** Limits used by the Zod schema and shown in the editor. */
export const LIMITS = {
  skills: 40,
  experience: 15,
  education: 10,
  projects: 30,
  certificates: 20,
  tagsPerProject: 8,
};
