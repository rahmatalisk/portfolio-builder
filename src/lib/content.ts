/**
 * Reading testimonials and blog posts for the public page and the editor preview.
 */
import "server-only";
import { connectDB } from "./db";
import { Post } from "@/models/Post";
import { Testimonial } from "@/models/Testimonial";
import type { PostSummary, Testimonial as TestimonialItem } from "@/components/templates/shared";

/** Approved testimonials, newest first. */
export async function getApprovedTestimonials(userId: string): Promise<TestimonialItem[]> {
  await connectDB();
  const rows = await Testimonial.find({ userId, status: "approved" }).sort({ createdAt: -1 }).limit(12).lean();
  return rows.map((t) => ({ id: String(t._id), name: t.name, role: t.role ?? "", message: t.message }));
}

/** Published posts, newest first (`limit` = how many). */
export async function getPublishedPosts(userId: string, limit = 50): Promise<PostSummary[]> {
  await connectDB();
  const rows = await Post.find({ userId, published: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select({ title: 1, slug: 1, excerpt: 1, createdAt: 1 })
    .lean<{ title: string; slug: string; excerpt?: string; createdAt: Date }[]>();
  return rows.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt ?? "",
    date: new Date(p.createdAt).toISOString(),
  }));
}
