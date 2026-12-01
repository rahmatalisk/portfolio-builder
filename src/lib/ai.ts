/**
 * Google Gemini (free tier) – a tiny client using plain fetch, no SDK.
 *
 * Request:  POST .../models/<model>:generateContent
 *           { systemInstruction, contents, generationConfig }
 * Response: candidates[0].content.parts[].text
 *
 * The daily limit (20 per user) lives here too, stored in MongoDB.
 */
import "server-only";
import { connectDB } from "./db";
import { APP_TIME_ZONE } from "./utils";
import { AiUsage } from "@/models/AiUsage";

export const AI_DAILY_LIMIT = 20;

// A stable, free-tier "Flash-Lite" model. Change it in .env.local if Google renames models.
const MODEL = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

export const aiReady = Boolean(process.env.GEMINI_API_KEY);

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  error?: { message?: string };
};

export async function generateText(system: string, prompt: string) {
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY ?? "", // key in a header, never in the URL
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.7, maxOutputTokens: 1024 },
    }),
    // Stop waiting after 20 seconds, so the daily use can still be refunded.
    signal: AbortSignal.timeout(20_000),
  });

  const data = (await response.json()) as GeminiResponse;
  if (!response.ok) throw new Error(data.error?.message ?? `Gemini error ${response.status}`);

  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error("Gemini returned an empty answer");
  return text;
}

/* ---------------- daily limit ---------------- */

function today() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIME_ZONE }).format(new Date());
}

/** How many AI requests the user has left today. */
export async function aiRemaining(userId: string) {
  await connectDB();
  const usage = await AiUsage.findOne({ userId, day: today() }).lean();
  return Math.max(0, AI_DAILY_LIMIT - (usage?.count ?? 0));
}

const isDuplicateKey = (error: unknown) => (error as { code?: number })?.code === 11000;

/**
 * Takes one request from today's 20 BEFORE calling Gemini.
 * One atomic database update does "check and add 1" together, so 50 clicks at
 * the same moment still cannot get past the limit.
 * Returns false when the limit is reached.
 */
export async function reserveAiUse(userId: string) {
  await connectDB();
  const filter = { userId, day: today(), count: { $lt: AI_DAILY_LIMIT } };
  try {
    // No row for today yet → upsert creates it with count 1.
    // Row at 20 → filter does not match → upsert tries to insert a 2nd row
    // for the same (user, day) → unique index error → limit reached.
    await AiUsage.updateOne(filter, { $inc: { count: 1 } }, { upsert: true });
    return true;
  } catch (error) {
    if (!isDuplicateKey(error)) throw error;
    // Another request created today's row at the same moment: try once more without upsert.
    const result = await AiUsage.updateOne(filter, { $inc: { count: 1 } });
    return result.modifiedCount === 1;
  }
}

/** Gives the request back when Gemini failed (only successful answers count). */
export async function refundAiUse(userId: string) {
  await connectDB();
  await AiUsage.updateOne({ userId, day: today(), count: { $gt: 0 } }, { $inc: { count: -1 } });
}
