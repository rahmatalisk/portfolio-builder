/**
 * Testimonial model – kind words from a teacher, teammate or client.
 * Every testimonial starts as "pending"; only "approved" ones are shown.
 */
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const TestimonialSchema = new Schema(
  {
    userId: { type: String, required: true, index: true }, // the portfolio OWNER
    name: { type: String, required: true },
    role: { type: String, default: "" }, // e.g. "Lecturer, University of South Asia"
    message: { type: String, required: true },
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
  },
  { timestamps: true },
);

export type TestimonialDoc = InferSchemaType<typeof TestimonialSchema>;

export const Testimonial: Model<TestimonialDoc> =
  (models.Testimonial as Model<TestimonialDoc>) ?? model<TestimonialDoc>("Testimonial", TestimonialSchema);
