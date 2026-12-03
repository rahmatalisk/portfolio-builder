import type { Metadata } from "next";
import { InboxIcon } from "lucide-react";
import { MessageActions } from "@/components/dashboard/message-actions";
import { EmptyState, PageHeader } from "@/components/dashboard/ui";
import { Badge } from "@/components/ui/badge";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime, nameInitials } from "@/lib/utils";
import { Message, type MessageDoc } from "@/models/Message";

export const metadata: Metadata = { title: "Messages" };

export default async function MessagesPage() {
  const user = await requireUser();
  await connectDB();

  // Newest first. 100 is plenty for a personal portfolio.
  const messages = await Message.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean<(MessageDoc & { _id: unknown; createdAt: Date })[]>();
  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="mx-auto grid grid-cols-1 max-w-3xl gap-6 sm:gap-8">
      <PageHeader
        icon={InboxIcon}
        eyebrow="Messages"
        title="Messages"
        description={
          messages.length === 0
            ? "Messages from the contact form on your page."
            : `${messages.length} message${messages.length === 1 ? "" : "s"}, ${unread} unread. Each one was also emailed to you.`
        }
      />

      {messages.length === 0 ? (
        <EmptyState icon={InboxIcon} title="No messages yet">
          Publish your portfolio and share the link. When a visitor uses the contact form, the message shows up here and
          in your email.
        </EmptyState>
      ) : (
        <ul className="grid gap-3 sm:gap-4">
          {messages.map((m) => (
            <li
              key={String(m._id)}
              className={cn(
                "surface relative grid gap-4 overflow-hidden p-4 sm:p-5",
                !m.read && "border-primary/40 bg-linear-to-br from-primary/[0.06] to-card",
              )}
            >
              {!m.read && <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1 bg-primary" />}
              <div className="flex items-start gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-sm font-semibold text-white">
                  {nameInitials(m.name) || "?"}
                </span>
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-medium">
                    <span className="break-words">{m.name}</span>
                    {!m.read && <Badge className="h-5 bg-signal text-white">New</Badge>}
                  </p>
                  <a href={`mailto:${m.email}`} className="truncate text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline">
                    {m.email}
                  </a>
                </div>
                <time className="shrink-0 text-xs text-muted-foreground max-sm:hidden" dateTime={new Date(m.createdAt).toISOString()}>
                  {formatDateTime(m.createdAt)}
                </time>
              </div>
              <p className="leading-relaxed break-words whitespace-pre-line">{m.message}</p>
              <time className="text-xs text-muted-foreground sm:hidden" dateTime={new Date(m.createdAt).toISOString()}>
                {formatDateTime(m.createdAt)}
              </time>
              <MessageActions id={String(m._id)} read={m.read} email={m.email} name={m.name} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
