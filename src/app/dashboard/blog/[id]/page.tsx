import type { Metadata } from "next";
import { isValidObjectId } from "mongoose";
import { notFound } from "next/navigation";
import { PostEditor } from "@/components/dashboard/post-editor";
import { connectDB } from "@/lib/db";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { Post, type PostDoc } from "@/models/Post";

export const metadata: Metadata = { title: "Edit post" };

export default async function EditPostPage({ params }: PageProps<"/dashboard/blog/[id]">) {
  const user = await requireUser();
  const { id } = await params;
  if (!isValidObjectId(id)) notFound();

  await connectDB();
  // `userId` in the filter: you can only open your OWN posts.
  const post = await Post.findOne({ _id: id, userId: user.id }).lean<PostDoc>();
  if (!post) notFound();

  const portfolio = await getOrCreatePortfolio(user);

  return (
    <PostEditor
      id={id}
      username={portfolio.username}
      initial={{
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt ?? "",
        content: post.content ?? "",
        published: Boolean(post.published),
      }}
    />
  );
}
