import type { Metadata } from "next";
import { PortfolioEditor } from "@/components/editor/portfolio-editor";
import { aiRemaining } from "@/lib/ai";
import { getApprovedTestimonials, getPublishedPosts } from "@/lib/content";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Editor" };

export default async function EditorPage({ searchParams }: PageProps<"/dashboard/editor">) {
  const user = await requireUser();
  const [portfolio, remaining, testimonials, posts, { tab }] = await Promise.all([
    getOrCreatePortfolio(user),
    aiRemaining(user.id),
    getApprovedTestimonials(user.id), // so the preview shows them too
    getPublishedPosts(user.id, 3),
    searchParams,
  ]);

  // Split: account-level fields stay here, the rest is editable content.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { userId, username, status, isPrivate, testimonialToken, ...content } = portfolio;

  return (
    <PortfolioEditor
      initial={content}
      username={username}
      initialStatus={status}
      initialTab={typeof tab === "string" ? tab : undefined}
      aiRemaining={remaining}
      testimonials={testimonials}
      posts={posts}
    />
  );
}
