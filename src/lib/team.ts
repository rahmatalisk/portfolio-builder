/**
 * The people who built this project.
 * Used by the landing page and the site's metadata (README has the same list).
 *
 * This file is the BASE list: the 8 names and the student IDs we already know.
 * Each member's phone number and profile photo are added at /dashboard/team/edit. They are saved
 * in MongoDB and laid over this list by `getTeam()` in lib/team-profiles.ts, so
 * nobody has to edit code to update a card.
 *
 * The student ID and phone number are shown on the public landing page, on purpose.
 */
import { ALLOWED_IMAGE_HOSTS } from "./portfolio-config";

export const TEAM_NAME = "Group A";

export type TeamMember = {
  name: string;
  studentId: string;
  /** Filled in at /dashboard/team/edit. */
  phone?: string;
  /** https link to the profile photo (uploaded at /dashboard/team/edit). Without one the card shows the initials. */
  photo?: string;
};

export const TEAM: TeamMember[] = [
  { name: "Rahmat Ali", studentId: "261-0322-006" },
  { name: "Md. Eleous", studentId: "261-0030-028" },
  { name: "Md. Masfiqur Rahman", studentId: "261-0167-028" },
  { name: "Md Al-Fahad", studentId: "261-0166-028" },
  { name: "Md Kamruzzaman", studentId: "261-0440-028" },
  { name: "Forkan Hossen Shanto", studentId: "261-0402-006" },
  { name: "Mostafizur Rahman", studentId: "" }, // ID not given yet: add it at /dashboard/team/edit
  { name: "Rakib Hasan", studentId: "261-0212-028" },
];

/** Shown on a card whose member has no student ID yet (a placeholder, never saved). */
export const DUMMY_STUDENT_ID = "0000";

/** Value of the "+ Add a new member" choice in the /dashboard/team/edit name list (admins only). */
export const NEW_MEMBER = "__new__";

/** Profile photos: JPG, PNG or WebP up to 2 MB (the same limit as the portfolio editor's uploads). */
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_BYTES = 2 * 1024 * 1024;

/**
 * Returns the link only when it is an https image from a host the site may show
 * (Cloudinary, Google, GitHub); otherwise undefined, so the card falls back to the initials.
 */
export function safePhoto(url: string | undefined | null) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && ALLOWED_IMAGE_HOSTS.includes(parsed.hostname) ? url : undefined;
  } catch {
    return undefined;
  }
}

/** "Md. Masfiqur Rahman" → "MR" (the "Md" prefix is skipped). */
export function initials(name: string) {
  const words = name.split(/\s+/).filter((word) => word && !/^md\.?$/i.test(word));
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word[0].toUpperCase()).join("") || name.trim()[0]?.toUpperCase() || "?";
}
