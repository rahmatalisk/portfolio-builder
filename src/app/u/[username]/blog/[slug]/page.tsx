/** One public blog post: /u/<username>/blog/<slug> */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Markdown } from "@/components/markdown";
import { BlogShell } from "@/components/templates/blog-shell";
import { connectDB } from "@/lib/db";
import { getVisiblePortfolio } from "@/lib/public-portfolio";
import { APP_TIME_ZONE } from "@/lib/utils";
import { Post, type PostDoc } from "@/models/Post";

type PostRow = PostDoc & { createdAt: Date };

/** The post, if the visitor may see it. `cache`: metadata + page share one lookup. */
const getPost = cache(async (username: string, slug: string) => {
  const visible = await getVisiblePortfolio(username);
  if (!visible) return null;

  await connectDB();
  const post = await Post.findOne({ userId: visible.portfolio.userId, slug }).lean<PostRow>();
  // Drafts are only visible to their author.
  if (!post || (!post.published && !visible.isOwner)) return null;
  return { ...visible, post };
});

export async function generateMetadata({ params }: PageProps<"/u/[username]/blog/[slug]">): Promise<Metadata> {
  const { username, slug } = await params;
  const found = await getPost(username, slug);
  if (!found || !found.isPublic || !found.post.published) return { title: "Not found", robots: { index: false } };

  const { post, portfolio } = found;
  return {
    title: { absolute: `${post.title} – ${portfolio.profile.name}` },
    description: post.excerpt || undefined,
    alternates: { canonical: `/u/${portfolio.username}/blog/${post.slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt || undefined },
  };
}

export default async function PublicPostPage({ params }: PageProps<"/u/[username]/blog/[slug]">) {
  const { username, slug } = await params;
  const found = await getPost(username, slug);
  if (!found) notFound();

  const { post, portfolio } = found;
  const date = new Intl.DateTimeFormat(portfolio.language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "long",
    timeZone: APP_TIME_ZONE,
  });

  return (
    <BlogShell portfolio={portfolio}>
      <article className="grid gap-8">
        <header className="grid gap-3">
          <time className="text-sm text-pf-muted" dateTime={new Date(post.createdAt).toISOString()}>
            {date.format(new Date(post.createdAt))}
            {!post.published && " · Draft (only you can see this)"}
          </time>
          <h1 className="text-4xl leading-tight font-semibold tracking-tight">{post.title}</h1>
          {post.excerpt && <p className="text-lg text-pf-muted">{post.excerpt}</p>}
        </header>
        <Markdown look="portfolio">{post.content ?? ""}</Markdown>
      </article>
    </BlogShell>
  );
}
