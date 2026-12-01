"use client";

import { useState } from "react";
import { MonitorIcon, SmartphoneIcon } from "lucide-react";
import { PortfolioView } from "@/components/templates/portfolio-view";
import type { PostSummary, Testimonial } from "@/components/templates/shared";
import type { PortfolioContent } from "@/lib/validations";
import { cn } from "@/lib/utils";

/**
 * Live preview: renders the REAL template with the editor's current
 * (unsaved) data, so every keystroke shows up immediately.
 */
export function PreviewPane({
  data,
  testimonials,
  posts,
}: {
  data: PortfolioContent;
  testimonials: Testimonial[];
  posts: PostSummary[];
}) {
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium">Live preview</p>
        <div role="radiogroup" aria-label="Preview size" className="inline-flex rounded-lg border bg-card p-0.5">
          {(
            [
              { id: "desktop", label: "Desktop", Icon: MonitorIcon },
              { id: "phone", label: "Phone", Icon: SmartphoneIcon },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={device === id}
              onClick={() => setDevice(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-sm text-muted-foreground",
                device === id && "bg-secondary text-foreground",
              )}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1 justify-center overflow-hidden rounded-2xl border bg-muted/60">
        {/* "relative" keeps absolutely placed parts of the template (like the
            contact form's hidden spam field) inside this scroll box. Without it
            they stretch the whole editor page. */}
        <div
          className={cn(
            "relative h-full overflow-y-auto transition-[width] duration-300",
            device === "phone" ? "w-[390px] max-w-full border-x shadow-sm" : "w-full",
          )}
        >
          <PortfolioView data={data} testimonials={testimonials} posts={posts} />
        </div>
      </div>
    </div>
  );
}
