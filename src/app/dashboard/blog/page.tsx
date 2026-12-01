import type { Metadata } from "next";
import Link from "next/link";
import { NotebookPenIcon, PlusIcon } from "lucide-react";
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
    <div className="mx-auto grid max-w-3xl gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <h1 className="text-4xl font-semibold tracking-tight">Blog</h1>
          <p className="text-muted-foreground">
            Write about projects, hackathons and what you learn. Published posts appear at /u/{portfolio.username}/blog.
          </p>
        </div>
        <Link href="/dashboard/blog/new" className={cn(buttonVariants(), "h-9 px-4")}>
          <PlusIcon /> New post
        </Link>
      </header>

      {posts.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
          <NotebookPenIcon className="size-8 text-muted-foreground" />
          <p className="font-medium">No posts yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            A short post about your final-year project is a great first one.
          </p>
        </div>
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {posts.map((post) => (
            <li key={String(post._id)}>
              <Link href={`/dashboard/blog/${String(post._id)}`} className="flex items-center justify-between gap-4 p-5 hover:bg-muted/40">
                <div className="grid min-w-0 gap-0.5">
                  <p className="truncate font-medium">{post.title}</p>
                  <p className="text-sm text-muted-foreground">Edited {formatDateTime(post.updatedAt)}</p>
                </div>
                <Badge variant={post.published ? "default" : "secondary"}>{post.published ? "Published" : "Draft"}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
