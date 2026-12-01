/**
 * AiUsage model – how many AI requests a user made on one day.
 * Used to enforce the limit of 20 requests per user per day.
 */
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const AiUsageSchema = new Schema({
  userId: { type: String, required: true },
  day: { type: String, required: true }, // "2026-11-30" in Bangladesh time
  count: { type: Number, default: 0 },
  // Old rows are useless after the day ends; delete them after 7 days.
  createdAt: { type: Date, default: Date.now, expires: 60 * 60 * 24 * 7 },
});

// One row per user per day.
AiUsageSchema.index({ userId: 1, day: 1 }, { unique: true });

export type AiUsageDoc = InferSchemaType<typeof AiUsageSchema>;

export const AiUsage: Model<AiUsageDoc> =
  (models.AiUsage as Model<AiUsageDoc>) ?? model<AiUsageDoc>("AiUsage", AiUsageSchema);
