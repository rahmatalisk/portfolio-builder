import type { Metadata } from "next";
import { QuoteIcon } from "lucide-react";
import { CopyButton } from "@/components/dashboard/copy-button";
import { NewLinkButton, TestimonialActions } from "@/components/dashboard/testimonial-actions";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { getOrCreatePortfolio } from "@/lib/portfolio";
import { requireUser } from "@/lib/session";
import { formatDateTime } from "@/lib/utils";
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
    <div className="mx-auto grid max-w-3xl gap-8">
      <header className="grid gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Testimonials</h1>
        <p className="text-muted-foreground">
          Ask teachers, teammates or clients for a few kind words. Nothing appears on your portfolio until you approve it.
        </p>
      </header>

      {/* The secret request link */}
      <section className="grid gap-3 rounded-2xl border bg-card p-6">
        <h2 className="text-lg font-semibold">Your request link</h2>
        <p className="rounded-lg bg-muted px-3 py-2 font-mono text-sm break-all">{requestUrl}</p>
        <div className="flex flex-wrap gap-2">
          <CopyButton text={requestUrl} />
          <NewLinkButton />
        </div>
        <p className="text-sm text-muted-foreground">Share it by email or chat. Make a new link if it is shared too widely.</p>
      </section>

      {GROUPS.map((group) => {
        const items = rows.filter((r) => r.status === group.status);
        if (group.status === "rejected" && items.length === 0) return null;
        return (
          <section key={group.status} className="grid gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              {group.title}
              <Badge variant="secondary">{items.length}</Badge>
            </h2>
            {items.length === 0 ? (
              <div className="flex items-center gap-3 rounded-2xl border border-dashed p-6 text-sm text-muted-foreground">
                <QuoteIcon className="size-5" /> {group.empty}
              </div>
            ) : (
              <ul className="grid gap-3">
                {items.map((t) => (
                  <li key={String(t._id)} className="grid gap-3 rounded-2xl border bg-card p-5">
                    <blockquote className="leading-relaxed">“{t.message}”</blockquote>
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <p>
                        <span className="font-medium">{t.name}</span>
                        {t.role && <span className="text-muted-foreground">, {t.role}</span>}
                      </p>
                      <time className="text-muted-foreground">{formatDateTime(t.createdAt)}</time>
                    </div>
                    <TestimonialActions id={String(t._id)} status={t.status} name={t.name} />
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
