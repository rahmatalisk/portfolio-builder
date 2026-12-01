import type { Metadata } from "next";
import { PostEditor } from "@/components/dashboard/post-editor";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);

  return (
    <PostEditor
      id={null}
      username={portfolio.username}
      initial={{ title: "", slug: "", excerpt: "", content: "", published: false }}
    />
  );
}
