/**
 * Portfolio model – one document per user.
 *
 * Lists (projects, experience…) are stored INSIDE the portfolio document
 * as arrays. A portfolio is always loaded as a whole, so one read gets
 * everything and we never need joins.
 */
import { randomBytes } from "node:crypto";
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";
import { DEFAULT_ACCENT, DEFAULT_SECTIONS, SECTION_KEYS, TEMPLATES, THEMES } from "@/lib/portfolio-config";

// `_id: false` because every item already has its own `id` made in the browser.
const ExperienceSchema = new Schema(
  { id: String, role: String, company: String, start: String, end: String, description: String },
  { _id: false },
);

const EducationSchema = new Schema(
  { id: String, school: String, degree: String, start: String, end: String, description: String },
  { _id: false },
);

const ProjectSchema = new Schema(
  {
    id: String,
    title: String,
    description: String,
    imageUrl: String,
    tags: [String],
    liveUrl: String,
    repoUrl: String,
  },
  { _id: false },
);

const CertificateSchema = new Schema(
  { id: String, title: String, issuer: String, year: String, url: String },
  { _id: false },
);

const SectionSchema = new Schema(
  { key: { type: String, enum: SECTION_KEYS }, visible: Boolean },
  { _id: false },
);

const PortfolioSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true }, // Better Auth user id
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: ["draft", "published"], default: "draft" },
    isPrivate: { type: Boolean, default: false },

    template: { type: String, enum: TEMPLATES, default: "minimal" },
    theme: { type: String, enum: THEMES, default: "light" },
    accentColor: { type: String, default: DEFAULT_ACCENT },
    language: { type: String, enum: ["en", "bn"], default: "en" }, // section titles language

    profile: {
      name: { type: String, default: "" },
      headline: { type: String, default: "" },
      bio: { type: String, default: "" },
      avatarUrl: { type: String, default: "" },
      location: { type: String, default: "" },
      email: { type: String, default: "" },
      phone: { type: String, default: "" },
    },

    skills: { type: [String], default: [] },
    experience: { type: [ExperienceSchema], default: [] },
    education: { type: [EducationSchema], default: [] },
    projects: { type: [ProjectSchema], default: [] },
    certificates: { type: [CertificateSchema], default: [] },

    socials: {
      github: { type: String, default: "" },
      linkedin: { type: String, default: "" },
      twitter: { type: String, default: "" },
      facebook: { type: String, default: "" },
      website: { type: String, default: "" },
    },

    // Array order = order on the page (changed by drag & drop).
    sections: { type: [SectionSchema], default: () => DEFAULT_SECTIONS },

    // Secret part of the testimonial request link (used in Step 5).
    testimonialToken: { type: String, default: () => randomBytes(16).toString("hex") },
  },
  { timestamps: true }, // adds createdAt and updatedAt
);

export type PortfolioDoc = InferSchemaType<typeof PortfolioSchema>;

// In development the file can load twice; reuse the model if it exists.
export const Portfolio: Model<PortfolioDoc> =
  (models.Portfolio as Model<PortfolioDoc>) ?? model<PortfolioDoc>("Portfolio", PortfolioSchema);
