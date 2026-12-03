/**
 * /testimonial/<secret token> – the link a user shares with teachers,
 * teammates or clients so they can write a testimonial.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Logo } from "@/components/logo";
import { TestimonialForm } from "@/components/testimonial-form";
import { connectDB } from "@/lib/db";
import { findUserById } from "@/lib/users";
import { Portfolio } from "@/models/Portfolio";

export const metadata: Metadata = {
  title: "Write a testimonial",
  robots: { index: false, follow: false }, // secret links must not appear in Google
};

export default async function TestimonialPage({ params }: PageProps<"/testimonial/[token]">) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) notFound();

  await connectDB();
  const portfolio = await Portfolio.findOne({ testimonialToken: token })
    .select({ userId: 1, "profile.name": 1 })
    .lean<{ userId: string; profile?: { name?: string } }>();
  const owner = portfolio ? await findUserById(portfolio.userId) : null;
  if (!portfolio || !owner || owner.banned) notFound();

  const name = portfolio.profile?.name || owner.name;

  return (
    <div className="dash-canvas min-h-dvh px-4 py-6 sm:px-6 sm:py-8">
      <Logo />
      <main className="mx-auto grid max-w-lg grid-cols-1 gap-6 py-8 sm:gap-8 sm:py-12">
        <header className="grid gap-3">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Testimonial</p>
          <h1 className="font-heading text-3xl leading-[1.1] font-semibold tracking-tight sm:text-4xl">
            Write a testimonial for <span className="inline-block">{name}</span>
          </h1>
          <p className="text-muted-foreground sm:text-lg">
            A few honest sentences about working or studying together. It is shown on <span className="inline-block">{name}&apos;s</span> portfolio only after
            they approve it.
          </p>
        </header>
        <div className="surface p-5 sm:p-7">
          <TestimonialForm token={token} ownerName={name} />
        </div>
      </main>
    </div>
  );
}
