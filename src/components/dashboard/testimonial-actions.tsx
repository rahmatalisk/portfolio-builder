"use client";

import { useTransition } from "react";
import { CheckIcon, EyeOffIcon, RefreshCwIcon, Trash2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";
import { deleteTestimonial, newTestimonialLink, setTestimonialStatus } from "@/actions/testimonials";
import { Button } from "@/components/ui/button";

type Status = "pending" | "approved" | "rejected";

/** Approve / reject / hide / delete buttons for one testimonial. */
export function TestimonialActions({ id, status, name }: { id: string; status: Status; name: string }) {
  const [pending, startTransition] = useTransition();

  const set = (next: Status, message: string) =>
    startTransition(async () => {
      await setTestimonialStatus(id, next);
      toast.success(message);
    });

  function remove() {
    if (!window.confirm(`Delete the testimonial from ${name}? This cannot be undone.`)) return;
    startTransition(async () => {
      await deleteTestimonial(id);
      toast.success("Testimonial deleted.");
    });
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "approved" && (
        <Button size="sm" className="h-9 px-3.5" disabled={pending} onClick={() => set("approved", "Approved. It now shows on your portfolio.")}>
          <CheckIcon /> Approve
        </Button>
      )}
      {status === "pending" && (
        <Button size="sm" variant="outline" className="h-9 px-3.5" disabled={pending} onClick={() => set("rejected", "Rejected. It will not be shown.")}>
          <XIcon /> Reject
        </Button>
      )}
      {status === "approved" && (
        <Button size="sm" variant="outline" className="h-9 px-3.5" disabled={pending} onClick={() => set("pending", "Hidden from your portfolio.")}>
          <EyeOffIcon /> Hide
        </Button>
      )}
      <Button size="sm" variant="ghost" className="h-9 px-3 text-muted-foreground hover:text-destructive" disabled={pending} onClick={remove}>
        <Trash2Icon /> Delete
      </Button>
    </div>
  );
}

/** Makes a new secret link. Anyone with the old link can no longer submit. */
export function NewLinkButton() {
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm("Create a new link? The old link will stop working.")) return;
    startTransition(async () => {
      await newTestimonialLink();
      toast.success("New link created.");
    });
  }

  return (
    <Button variant="ghost" className="h-10 px-3.5" onClick={onClick} disabled={pending}>
      <RefreshCwIcon /> New link
    </Button>
  );
}
