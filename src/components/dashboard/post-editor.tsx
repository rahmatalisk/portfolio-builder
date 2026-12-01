"use client";

/**
 * Write / edit one blog post. Markdown on the left ("Write"), the rendered
 * result on "Preview". The link (slug) is made from the title automatically
 * until you edit it yourself.
 */
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeftIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { deletePost, savePost } from "@/actions/blog";
import { Field } from "@/components/form/field";
import { TextareaField } from "@/components/form/textarea-field";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fieldErrors, postSchema, type PostInput } from "@/lib/validations";

/** "My First Hackathon!" → "my-first-hackathon" */
function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const MARKDOWN_HELP = "# Heading   **bold**   *italic*   [link](https://…)   - list item   `code`";

export function PostEditor({ id, initial, username }: { id: string | null; initial: PostInput; username: string }) {
  const router = useRouter();
  const [post, setPost] = useState(initial);
  const [slugEdited, setSlugEdited] = useState(Boolean(id)); // existing posts keep their link
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  function setTitle(title: string) {
    setPost((p) => ({ ...p, title, slug: slugEdited ? p.slug : slugify(title) }));
  }

  function save() {
    const parsed = postSchema.safeParse(post);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      toast.error("Check the highlighted fields.");
      return;
    }
    startTransition(async () => {
      const result = await savePost(id, parsed.data);
      if (!result.ok) {
        setErrors(result.errors ?? {});
        toast.error(result.message);
        return;
      }
      setErrors({});
      toast.success(parsed.data.published ? "Post saved and published." : "Draft saved.");
      if (!id) router.replace(`/dashboard/blog/${result.id}`); // now it has an id
      router.refresh();
    });
  }

  function remove() {
    if (!id || !window.confirm("Delete this post? This cannot be undone.")) return;
    startTransition(async () => {
      await deletePost(id);
      toast.success("Post deleted.");
      router.push("/dashboard/blog");
    });
  }

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <Link href="/dashboard/blog" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> All posts
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">{id ? "Edit post" : "New post"}</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm">
            <Switch checked={post.published} onCheckedChange={(published) => setPost((p) => ({ ...p, published }))} />
            Published
          </label>
          <Button className="h-9 px-4" onClick={save} disabled={pending}>
            {pending ? "Saving…" : "Save"}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 rounded-2xl border bg-card p-5 sm:p-6">
        <Field label="Title" name="title" value={post.title} onChange={(e) => setTitle(e.target.value)} error={errors.title} />
        <div className="grid gap-2">
          <Field
            label="Link"
            name="slug"
            value={post.slug}
            onChange={(e) => {
              setSlugEdited(true);
              setPost((p) => ({ ...p, slug: e.target.value.toLowerCase() }));
            }}
            error={errors.slug}
            spellCheck={false}
          />
          <p className="text-xs text-muted-foreground">
            /u/{username}/blog/{post.slug || "…"}
          </p>
        </div>
        <TextareaField
          label="Summary"
          name="excerpt"
          rows={2}
          maxLength={300}
          value={post.excerpt}
          onChange={(e) => setPost((p) => ({ ...p, excerpt: e.target.value }))}
          error={errors.excerpt}
          placeholder="One or two sentences. Shown in lists and in Google results."
        />

        <Tabs defaultValue="write" className="gap-3">
          <TabsList>
            <TabsTrigger value="write" className="px-3">Write</TabsTrigger>
            <TabsTrigger value="preview" className="px-3">Preview</TabsTrigger>
          </TabsList>
          <TabsContent value="write">
            <TextareaField
              label="Post (Markdown)"
              name="content"
              rows={16}
              value={post.content}
              onChange={(e) => setPost((p) => ({ ...p, content: e.target.value }))}
              error={errors.content}
              className="font-mono text-sm"
              placeholder={"## What I built\n\nWrite your post here. Markdown works."}
            />
            <p className="text-xs text-muted-foreground">{MARKDOWN_HELP}</p>
          </TabsContent>
          <TabsContent value="preview">
            <div className="min-h-64 rounded-xl border bg-background p-5">
              {post.content.trim() ? (
                <Markdown>{post.content}</Markdown>
              ) : (
                <p className="text-sm text-muted-foreground">Nothing to preview yet.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {id && (
        <Button variant="ghost" className="h-9 w-fit px-3 text-muted-foreground hover:text-destructive" onClick={remove} disabled={pending}>
          <Trash2Icon /> Delete post
        </Button>
      )}
    </div>
  );
}
