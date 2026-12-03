"use client";

import { useTransition } from "react";
import { MailOpenIcon, MailIcon, ReplyIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { deleteMessage, setMessageRead } from "@/actions/messages";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Reply / mark read / delete buttons under one message. */
export function MessageActions({ id, read, email, name }: { id: string; read: boolean; email: string; name: string }) {
  // useTransition gives us `pending` while the Server Action runs.
  const [pending, startTransition] = useTransition();

  function toggleRead() {
    startTransition(() => setMessageRead(id, !read));
  }

  function remove() {
    if (!window.confirm(`Delete the message from ${name}? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteMessage(id);
      toast.success("Message deleted.");
    });
  }

  return (
    <div className="flex flex-wrap gap-2 border-t pt-4">
      <a
        href={`mailto:${email}?subject=${encodeURIComponent("Re: your message")}`}
        onClick={() => !read && toggleRead()}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-9 px-3.5")}
      >
        <ReplyIcon /> Reply
      </a>
      <Button variant="ghost" size="sm" className="h-9 px-3" onClick={toggleRead} disabled={pending}>
        {read ? <MailIcon /> : <MailOpenIcon />}
        {read ? "Mark as unread" : "Mark as read"}
      </Button>
      <Button variant="ghost" size="sm" className="h-9 px-3 text-muted-foreground hover:text-destructive" onClick={remove} disabled={pending}>
        <Trash2Icon /> Delete
      </Button>
    </div>
  );
}
