/**
 * Blog posts: create, update, delete. Only ever the logged-in user's posts.
 */
"use server";

import { isValidObjectId } from "mongoose";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { fieldErrors, postSchema } from "@/lib/validations";
import { Post } from "@/models/Post";

type Result = { ok: true; id: string } | { ok: false; message: string; errors?: Record<string, string> };

/** `id` = null creates a new post; otherwise updates that post. */
export async function savePost(id: string | null, input: unknown): Promise<Result> {
  const user = await requireUser();

  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check the highlighted fields.", errors: fieldErrors(parsed.error) };

  // `id` comes from the browser: it must be null or a real ObjectId string.
  if (id !== null && !isValidObjectId(id)) return { ok: false, message: "Post not found." };

  await connectDB();
  const slugTaken = { ok: false as const, message: "You already have a post with this link.", errors: { slug: "Already used by another post" } };

  // The slug must be unique among THIS user's posts.
  const clash = await Post.exists({ userId: user.id, slug: parsed.data.slug, ...(id && { _id: { $ne: id } }) });
  if (clash) return slugTaken;

  try {
    if (id) {
      const result = await Post.updateOne({ _id: id, userId: user.id }, { $set: parsed.data });
      if (result.matchedCount === 0) return { ok: false, message: "Post not found." };
      revalidatePath("/dashboard/blog");
      return { ok: true, id };
    }

    const post = await Post.create({ userId: user.id, ...parsed.data });
    revalidatePath("/dashboard/blog");
    return { ok: true, id: String(post._id) };
  } catch (error) {
    // Same slug saved at the same moment from two tabs → unique index error.
    if ((error as { code?: number }).code === 11000) return slugTaken;
    throw error;
  }
}

export async function deletePost(id: string) {
  const user = await requireUser();
  if (!isValidObjectId(id)) return;
  await connectDB();
  await Post.deleteOne({ _id: id, userId: user.id });
  revalidatePath("/dashboard/blog");
}
