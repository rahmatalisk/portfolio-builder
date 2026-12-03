import type { Metadata } from "next";
import { LinkIcon, QuoteIcon } from "lucide-react";
import { CopyButton } from "@/components/dashboard/copy-button";
import { NewLinkButton, TestimonialActions } from "@/components/dashboard/testimonial-actions";
import { EmptyState, PageHeader, Panel } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { formatDateTime, nameInitials } from "@/lib/utils";
import { Testimonial, type TestimonialDoc } from "@/models/Testimonial";

export const metadata: Metadata = { title: "Testimonials" };

type Row = TestimonialDoc & { _id: unknown; createdAt: Date };

const GROUPS = [
  { status: "pending", title: "Waiting for your approval", empty: "Nothing waiting." },
  { status: "approved", title: "Shown on your portfolio", empty: "No approved testimonials yet." },
  { status: "rejected", title: "Rejected", empty: "" },
] as const;

export default async function TestimonialsPage() {
  const user = await requireUser();
  const portfolio = await getOrCreatePortfolio(user);
  await connectDB();
  const rows = await Testimonial.find({ userId: user.id }).sort({ createdAt: -1 }).limit(200).lean<Row[]>();

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const requestUrl = `${appUrl}/testimonial/${portfolio.testimonialToken}`;

  return (
    <div className="mx-auto grid grid-cols-1 max-w-3xl gap-6 sm:gap-8">
      <PageHeader
        icon={QuoteIcon}
        eyebrow="Testimonials"
        title="Testimonials"
        description="Ask teachers, teammates or clients for a few kind words. Nothing appears on your portfolio until you approve it."
      />

      {/* The secret request link */}
      <Panel title="Your request link" icon={LinkIcon} description="Share it by email or chat. Make a new link if it is shared too widely.">
        <p className="rounded-xl border bg-muted/50 px-3.5 py-3 font-mono text-[0.8rem] leading-relaxed break-all sm:text-sm">{requestUrl}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={requestUrl} />
          <NewLinkButton />
        </div>
      </Panel>

      {GROUPS.map((group) => {
        const items = rows.filter((r) => r.status === group.status);
        if (group.status === "rejected" && items.length === 0) return null;
        return (
          <section key={group.status} className="grid gap-4">
            <h2 className="flex items-center gap-2.5 font-heading text-xl font-semibold">
              {group.title}
              <Badge variant="secondary" className="h-6 min-w-6 px-2 text-sm tabular-nums">
                {items.length}
              </Badge>
            </h2>
            {items.length === 0 ? (
              <EmptyState icon={QuoteIcon} title={group.empty} className="py-8 sm:py-10" />
            ) : (
              <ul className="grid gap-3 sm:gap-4">
                {items.map((t) => (
                  <li key={String(t._id)} className="surface relative grid gap-4 overflow-hidden p-4 sm:p-5">
                    <QuoteIcon aria-hidden="true" className="absolute top-4 right-4 size-10 text-primary/10 sm:size-12" />
                    <blockquote className="relative leading-relaxed break-words">“{t.message}”</blockquote>
                    <div className="flex items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-sm font-semibold text-white">
                        {nameInitials(t.name) || "?"}
                      </span>
                      <p className="grid min-w-0 flex-1 text-sm leading-snug">
                        <span className="truncate font-medium">{t.name}</span>
                        <span className="truncate text-muted-foreground">
                          {t.role ? `${t.role} · ` : ""}
                          {formatDateTime(t.createdAt)}
                        </span>
                      </p>
                    </div>
                    <div className="border-t pt-4">
                      <TestimonialActions id={String(t._id)} status={t.status} name={t.name} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
