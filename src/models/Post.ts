/**
 * Post model – a blog post written in Markdown.
 * URL: /u/<username>/blog/<slug>
 */
import { Schema, model, models, type InferSchemaType, type Model } from "mongoose";

const PostSchema = new Schema(
  {
    userId: { type: String, required: true },
    title: { type: String, required: true },
    slug: { type: String, required: true }, // "my-first-hackathon"
    excerpt: { type: String, default: "" }, // short summary for lists and SEO
    content: { type: String, default: "" }, // Markdown text
    published: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// A user cannot have two posts with the same slug (two users can).
PostSchema.index({ userId: 1, slug: 1 }, { unique: true });

export type PostDoc = InferSchemaType<typeof PostSchema>;

export const Post: Model<PostDoc> = (models.Post as Model<PostDoc>) ?? model<PostDoc>("Post", PostSchema);
