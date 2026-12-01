/**
 * RateLimit model – counts requests per "key" (e.g. "upload:<userId>") per time window.
 * `_id` is "<key>:<window start>", so there is exactly ONE document per key and window.
 * MongoDB deletes each row automatically when `expiresAt` passes (TTL index).
 */
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const RateLimitSchema = new Schema({
  _id: { type: String, required: true },
  count: { type: Number, default: 0 },
  // `expires: 0` = delete the document at the time stored in this field.
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export type RateLimitDoc = InferSchemaType<typeof RateLimitSchema>;

export const RateLimit: Model<RateLimitDoc> =
  (models.RateLimit as Model<RateLimitDoc>) ?? model<RateLimitDoc>("RateLimit", RateLimitSchema);
