import type { Metadata } from "next";
import { InboxIcon } from "lucide-react";
import { MessageActions } from "@/components/dashboard/message-actions";
import { connectDB } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { cn, formatDateTime } from "@/lib/utils";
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
    <div className="mx-auto grid max-w-3xl gap-8">
      <header className="grid gap-2">
        <h1 className="text-4xl font-semibold tracking-tight">Messages</h1>
        <p className="text-muted-foreground">
          {messages.length === 0
            ? "Messages from the contact form on your page."
            : `${messages.length} message${messages.length === 1 ? "" : "s"}, ${unread} unread. Each one was also emailed to you.`}
        </p>
      </header>

      {messages.length === 0 ? (
        <div className="grid justify-items-center gap-3 rounded-2xl border border-dashed p-12 text-center">
          <InboxIcon className="size-8 text-muted-foreground" />
          <p className="font-medium">No messages yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Publish your portfolio and share the link. When a visitor uses the contact form, the message shows up here
            and in your email.
          </p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {messages.map((m) => (
            <li
              key={String(m._id)}
              className={cn("grid gap-3 rounded-2xl border bg-card p-5", !m.read && "border-primary/50 ring-1 ring-primary/20")}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="flex items-center gap-2 font-medium">
                  {!m.read && <span className="size-2 rounded-full bg-signal" aria-label="Unread" />}
                  {m.name}
                  <span className="font-normal text-muted-foreground">{m.email}</span>
                </p>
                <time className="text-sm text-muted-foreground" dateTime={new Date(m.createdAt).toISOString()}>
                  {formatDateTime(m.createdAt)}
                </time>
              </div>
              <p className="leading-relaxed whitespace-pre-line">{m.message}</p>
              <MessageActions id={String(m._id)} read={m.read} email={m.email} name={m.name} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
