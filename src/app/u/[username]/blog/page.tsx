/** Public list of blog posts: /u/<username>/blog */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogShell } from "@/components/templates/blog-shell";
import { templateText } from "@/components/templates/shared";
import { getPublishedPosts } from "@/lib/content";
import { getVisiblePortfolio } from "@/lib/public-portfolio";
import { APP_TIME_ZONE } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/u/[username]/blog">): Promise<Metadata> {
  const { username } = await params;
  const visible = await getVisiblePortfolio(username);
  if (!visible?.isPublic) return { title: "Not found", robots: { index: false } };
  return {
    title: { absolute: `Blog – ${visible.portfolio.profile.name}` },
    alternates: { canonical: `/u/${visible.portfolio.username}/blog` },
  };
}

export default async function PublicBlogPage({ params }: PageProps<"/u/[username]/blog">) {
  const { username } = await params;
  const visible = await getVisiblePortfolio(username);
  if (!visible) notFound();

  const { portfolio } = visible;
  const posts = await getPublishedPosts(portfolio.userId);
  const t = templateText(portfolio);
  const date = new Intl.DateTimeFormat(portfolio.language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "long",
    timeZone: APP_TIME_ZONE,
  });

  return (
    <BlogShell portfolio={portfolio}>
      <h1 className="text-4xl font-semibold tracking-tight">{t.sections.blog}</h1>
      {posts.length === 0 ? (
        <p className="mt-8 text-pf-muted">{t.portfolio.noPosts}</p>
      ) : (
        <ul className="mt-10 grid gap-10">
          {posts.map((post) => (
            <li key={post.slug} className="grid gap-2">
              <time className="text-sm text-pf-muted" dateTime={post.date}>
                {date.format(new Date(post.date))}
              </time>
              <Link href={`/u/${portfolio.username}/blog/${post.slug}`} className="text-2xl font-semibold tracking-tight hover:text-pf-accent-text">
                {post.title}
              </Link>
              {post.excerpt && <p className="leading-relaxed text-pf-muted">{post.excerpt}</p>}
            </li>
          ))}
        </ul>
      )}
    </BlogShell>
  );
}
