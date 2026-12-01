"use client";

import { useState } from "react";
import { MailCheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

/**
 * Shown after sign up (or when an unverified user tries to log in).
 * Lets the user ask for a new verification email.
 */
export function CheckInbox({ email, onBack }: { email: string; onBack: () => void }) {
  const [sending, setSending] = useState(false);

  async function resend() {
    setSending(true);
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL: "/dashboard" });
    setSending(false);
    if (error) toast.error(error.message ?? "Could not send the email. Try again in a few minutes.");
    else toast.success("A new verification link is on its way.");
  }

  return (
    <div className="grid gap-6">
      <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
        <MailCheckIcon className="size-6" />
      </div>
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Check your inbox</h1>
        <p className="text-muted-foreground">
          We sent a verification link to <span className="font-medium text-foreground">{email}</span>. Open it
          to activate your account. The link works for 1 hour.
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button variant="outline" size="lg" className="h-10" onClick={resend} disabled={sending}>
          {sending ? "Sending…" : "Send the link again"}
        </Button>
        <Button variant="ghost" size="lg" className="h-10" onClick={onBack}>
          Use another email
        </Button>
      </div>
    </div>
  );
}
