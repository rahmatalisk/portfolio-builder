import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRightIcon, NotebookPenIcon, PlusIcon } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { connectDB } from "@/lib/db";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";
import { Post } from "@/models/Post";

export const metadata: Metadata = { title: "Blog" };

type Row = { _id: unknown; title: string; slug: string; published: boolean; updatedAt: Date };

export default async function BlogListPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);
  await connectDB();
  const posts = await Post.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .select({ title: 1, slug: 1, published: 1, updatedAt: 1 })
    .lean<Row[]>();

  return (
    <div className="mx-auto grid grid-cols-1 max-w-3xl gap-6 sm:gap-8">
      <PageHeader
        icon={NotebookPenIcon}
        eyebrow="Blog"
        title="Blog"
        description={`Write about projects, hackathons and what you learn. Published posts appear at /u/${portfolio.username}/blog.`}
        actions={
          <Link href="/dashboard/blog/new" className={cn(buttonVariants(), "h-10 px-4 max-sm:w-full")}>
            <PlusIcon /> New post
          </Link>
        }
      />

      {posts.length === 0 ? (
        <EmptyState
          icon={NotebookPenIcon}
          title="No posts yet"
          action={
            <Link href="/dashboard/blog/new" className={cn(buttonVariants(), "h-10 px-4")}>
              <PlusIcon /> Write your first post
            </Link>
          }
        >
          A short post about your final-year project is a great first one.
        </EmptyState>
      ) : (
        <ul className="grid gap-3">
          {posts.map((post) => (
            <li key={String(post._id)}>
              <Link href={`/dashboard/blog/${String(post._id)}`} className="surface surface-link group flex items-center gap-4 p-4 sm:p-5">
                <span className="icon-chip size-11 rounded-xl max-sm:hidden">
                  <NotebookPenIcon className="size-5" aria-hidden="true" />
                </span>
                <div className="grid min-w-0 flex-1 gap-1">
                  <p className="font-heading text-base leading-snug font-semibold break-words sm:text-lg">{post.title}</p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
                    <Badge variant={post.published ? "default" : "secondary"}>{post.published ? "Published" : "Draft"}</Badge>
                    <span>Edited {formatDateTime(post.updatedAt)}</span>
                  </p>
                </div>
                <ChevronRightIcon className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
