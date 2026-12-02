/**
 * The people who built this project.
 * Used by the landing page and the site's metadata (README has the same list).
 *
 * Student IDs are kept here for reference but are NOT shown on the website,
 * because the landing page is public.
 */
export const TEAM_NAME = "Group A";

/** Text in both languages of the site (the home page has an EN | বাংলা switch). */
type Localized<T> = { en: T; bn: T };

export type TeamMember = {
  name: string;
  studentId: string;
  /**
   * What this person built. Both are optional; a card with neither shows only the
   * name. Fill them in here, on the member's own line, in English and Bangla:
   *   role: { en: "Backend", bn: "ব্যাকএন্ড" },
   *   work: { en: ["Login and sign-up", "Admin panel"], bn: ["লগইন ও সাইন-আপ", "অ্যাডমিন প্যানেল"] },
   * Keep `work` to 2–4 short items.
   */
  role?: Localized<string>;
  work?: Localized<string[]>;
};

export const TEAM: TeamMember[] = [
  { name: "Rahmat Ali", studentId: "261-0322-006" },
  { name: "Md. Eleous", studentId: "261-0030-028" },
  { name: "Md. Masfiqur Rahman", studentId: "261-0167-028" },
  { name: "Md Al-Fahad", studentId: "261-0166-028" },
  { name: "Md Kamruzzaman", studentId: "261-0440-028" },
  { name: "Forkan Hossen Shanto", studentId: "261-0402-006" },
  { name: "Mostafizur Rahman", studentId: "" }, // ID not given yet
  { name: "Rakib Hasan", studentId: "261-0212-028" },
];

/** "Md. Masfiqur Rahman" → "MR" (the "Md" prefix is skipped). */
export function initials(name: string) {
  const words = name.split(" ").filter((word) => !/^md\.?$/i.test(word));
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return picked.map((word) => word[0].toUpperCase()).join("");
}
