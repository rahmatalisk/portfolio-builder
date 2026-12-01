/**
 * AnalyticsEvent model – one row per page view or project click.
 *
 * We store NO personal data: no IP address, no cookies, only the device type
 * and the website the visitor came from. Rows older than one year are deleted
 * automatically (TTL index), which keeps the free MongoDB cluster small.
 */
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

const AnalyticsEventSchema = new Schema({
  userId: { type: String, required: true }, // the portfolio OWNER
  type: { type: String, enum: ["view", "project_click"], required: true },
  projectId: { type: String, default: "" }, // only for project clicks
  device: { type: String, enum: ["mobile", "tablet", "desktop"], default: "desktop" },
  referrer: { type: String, default: "" }, // e.g. "linkedin.com", "" = direct
  createdAt: { type: Date, default: Date.now, expires: ONE_YEAR_IN_SECONDS },
});

// Makes "all events of this user in the last 30 days" fast.
AnalyticsEventSchema.index({ userId: 1, createdAt: -1 });

export type AnalyticsEventDoc = InferSchemaType<typeof AnalyticsEventSchema>;

export const AnalyticsEvent: Model<AnalyticsEventDoc> =
  (models.AnalyticsEvent as Model<AnalyticsEventDoc>) ??
  model<AnalyticsEventDoc>("AnalyticsEvent", AnalyticsEventSchema);
