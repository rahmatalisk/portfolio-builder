/**
 * Shows Markdown as HTML (blog posts).
 *
 * Safe by default: react-markdown does NOT render raw HTML from the text,
 * so a post cannot inject <script> tags. remark-gfm adds tables, task lists
 * and ~~strikethrough~~ (GitHub-flavoured Markdown).
 */
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

// Typography colours read the portfolio's own colours (see portfolio-theme.ts).
const PORTFOLIO_PROSE =
  "[--tw-prose-body:var(--pf-fg)] [--tw-prose-headings:var(--pf-fg)] [--tw-prose-lead:var(--pf-muted)] " +
  "[--tw-prose-links:var(--pf-accent-text)] [--tw-prose-bold:var(--pf-fg)] [--tw-prose-counters:var(--pf-muted)] " +
  "[--tw-prose-bullets:var(--pf-muted)] [--tw-prose-hr:var(--pf-border)] [--tw-prose-quotes:var(--pf-fg)] " +
  "[--tw-prose-quote-borders:var(--pf-accent)] [--tw-prose-captions:var(--pf-muted)] [--tw-prose-code:var(--pf-fg)] " +
  "[--tw-prose-pre-code:var(--pf-fg)] [--tw-prose-pre-bg:var(--pf-card)] [--tw-prose-th-borders:var(--pf-border)] " +
  "[--tw-prose-td-borders:var(--pf-border)]";

export function Markdown({ children, look = "app" }: { children: string; look?: "app" | "portfolio" }) {
  return (
    <div
      className={cn(
        "prose max-w-none prose-headings:font-heading prose-headings:tracking-tight prose-img:rounded-xl",
        look === "portfolio" ? PORTFOLIO_PROSE : "dark:prose-invert",
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Links to other websites open in a new tab, safely.
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a href={href} {...(external && { target: "_blank", rel: "noopener noreferrer" })}>
                {children}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
