/**
 * Reads the visitor's language from the "lang" cookie (server only).
 */
import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE, getDictionary, isLang, type Lang } from "./i18n";

export async function getLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : "en";
}

export async function getT() {
  return getDictionary(await getLang());
}
