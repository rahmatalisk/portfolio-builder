/**
 * Zod schemas = the rules every form must follow.
 *
 * The SAME schema is used in two places:
 *  1. In the browser, to show errors while typing (fast feedback).
 *  2. On the server, before saving anything (real security).
 */
import { z } from "zod";
import { LANGUAGES } from "./i18n";
import {
  ALLOWED_IMAGE_HOSTS,
  LIMITS,
  RESERVED_USERNAMES,
  SECTION_KEYS,
  TEMPLATES,
  THEMES,
} from "./portfolio-config";

// First clean the text (trim + lowercase), then check it is an email.
export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email address"));

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(128, "Use at most 128 characters")
  .regex(/[a-zA-Z]/, "Add at least one letter")
  .regex(/[0-9]/, "Add at least one number");

/* ---------- Auth ---------- */

export const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(60, "Name is too long"),
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password"),
});

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirm: z.string(),
  })
  .refine((data) => data.password === data.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

/* ---------- Account settings ---------- */

export const updateNameSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name").max(60, "Name is too long"),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: passwordSchema,
    confirm: z.string(),
  })
  .refine((data) => data.newPassword === data.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

/* ---------- Portfolio ---------- */

/** Empty, or a link that starts with http:// or https:// */
const optionalUrl = z
  .string()
  .trim()
  .max(300, "Link is too long")
  .refine((v) => v === "" || /^https?:\/\/\S+$/i.test(v), "Start the link with https://");

/** Empty, or an image hosted on Cloudinary / Google / GitHub. */
const optionalImage = z
  .string()
  .trim()
  .refine((v) => {
    if (v === "") return true;
    try {
      const url = new URL(v);
      return url.protocol === "https:" && ALLOWED_IMAGE_HOSTS.includes(url.hostname);
    } catch {
      return false;
    }
  }, "Upload the image instead of pasting a link");

const text = (max: number) => z.string().trim().max(max, `Use at most ${max} characters`);
const required = (label: string, max: number) => text(max).min(1, `${label} is required`);
const id = z.string().min(1).max(50); // random id made in the browser (used as React key)

export const experienceItemSchema = z.object({
  id,
  role: required("Role", 80),
  company: required("Company", 80),
  start: text(30),
  end: text(30),
  description: text(1000),
});

export const educationItemSchema = z.object({
  id,
  school: required("School", 100),
  degree: required("Degree", 100),
  start: text(30),
  end: text(30),
  description: text(600),
});

export const projectItemSchema = z.object({
  id,
  title: required("Title", 80),
  description: text(1000),
  imageUrl: optionalImage,
  tags: z.array(text(25).min(1)).max(LIMITS.tagsPerProject, `Use at most ${LIMITS.tagsPerProject} tags`),
  liveUrl: optionalUrl,
  repoUrl: optionalUrl,
});

export const certificateItemSchema = z.object({
  id,
  title: required("Title", 100),
  issuer: text(80),
  year: text(20),
  url: optionalUrl,
});

/** Everything the editor can change (username / publish live in settings). */
export const portfolioContentSchema = z.object({
  profile: z.object({
    name: required("Name", 60),
    headline: text(120),
    bio: text(1500),
    avatarUrl: optionalImage,
    location: text(80),
    email: z.union([z.literal(""), emailSchema]),
    phone: text(30),
  }),
  skills: z.array(text(40).min(1)).max(LIMITS.skills, `Use at most ${LIMITS.skills} skills`),
  experience: z.array(experienceItemSchema).max(LIMITS.experience),
  education: z.array(educationItemSchema).max(LIMITS.education),
  projects: z.array(projectItemSchema).max(LIMITS.projects),
  certificates: z.array(certificateItemSchema).max(LIMITS.certificates),
  socials: z.object({
    github: optionalUrl,
    linkedin: optionalUrl,
    twitter: optionalUrl,
    facebook: optionalUrl,
    website: optionalUrl,
  }),
  sections: z.array(z.object({ key: z.enum(SECTION_KEYS), visible: z.boolean() })),
  template: z.enum(TEMPLATES),
  theme: z.enum(THEMES),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Pick a colour like #1E5A44"),
  language: z.enum(LANGUAGES), // language of the section titles on the public page
});

export type PortfolioContent = z.infer<typeof portfolioContentSchema>;
export type ExperienceItem = z.infer<typeof experienceItemSchema>;
export type EducationItem = z.infer<typeof educationItemSchema>;
export type ProjectItem = z.infer<typeof projectItemSchema>;
export type CertificateItem = z.infer<typeof certificateItemSchema>;

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters")
  .max(30, "Use at most 30 characters")
  .regex(/^[a-z0-9-]+$/, "Use only letters, numbers and dashes")
  .refine((v) => !v.startsWith("-") && !v.endsWith("-"), "Cannot start or end with a dash")
  .refine((v) => !RESERVED_USERNAMES.includes(v), "This name is reserved");

export const portfolioSettingsSchema = z.object({
  username: usernameSchema,
  isPrivate: z.boolean(),
});

/* ---------- Contact form (public page) ---------- */

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Name is too long"),
  email: emailSchema,
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(2000, "Keep it under 2000 characters"),
});

/* ---------- Testimonial request form ---------- */

export const testimonialSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60, "Name is too long"),
  role: z.string().trim().max(80, "Keep it under 80 characters"),
  message: z.string().trim().min(20, "Write at least 20 characters").max(600, "Keep it under 600 characters"),
});

/* ---------- Team card ("Meet Group A" on the home page, filled in at /dashboard/team/edit) ---------- */

/** A person's name: trimmed, with runs of spaces made single ("Md   Ali" → "Md Ali"). */
const personName = z
  .string()
  .transform((value) => value.trim().replace(/\s+/g, " "))
  .pipe(z.string().max(60, "Name is too long"));

export const teamProfileSchema = z.object({
  // An existing member's name, or NEW_MEMBER (admins only, checked in the action) with `newName`.
  member: personName.pipe(z.string().min(2, "Pick a name from the list")),
  newName: personName,
  // Both are optional (a card can be saved with just a photo), but checked when filled in.
  studentId: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\d{3}-\d{4}-\d{3}$/.test(value), "Use the format 261-0322-006"),
  // e.g. 01712345678, +880 1712-345678
  phone: z
    .string()
    .trim()
    .refine((value) => value === "" || /^\+?[0-9][0-9\s()-]{5,19}$/.test(value), "Enter a valid phone number, like 01712345678"),
});

/* ---------- Blog post ---------- */

export const postSchema = z.object({
  title: z.string().trim().min(3, "Write a title").max(120, "Title is too long"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Use at least 3 characters")
    .max(80, "Use at most 80 characters")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes"),
  excerpt: z.string().trim().max(300, "Keep the summary under 300 characters"),
  content: z.string().max(20000, "The post is too long (20,000 characters max)"),
  published: z.boolean(),
});

export type PostInput = z.infer<typeof postSchema>;

/**
 * Turns Zod errors into { "field.path": "first error message" }.
 * Nested fields get dotted keys, e.g. "projects.2.liveUrl".
 */
export function fieldErrors(error: z.ZodError) {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    result[key] ??= issue.message;
  }
  return result;
}
