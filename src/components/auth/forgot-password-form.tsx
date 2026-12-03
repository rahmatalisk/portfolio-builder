"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeftIcon, MailIcon } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { authClient } from "@/lib/auth-client";
import { fieldErrors, forgotPasswordSchema } from "@/lib/validations";

export function ForgotPasswordForm() {
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = forgotPasswordSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setError(fieldErrors(parsed.error).email);
    setError(undefined);

    setLoading(true);
    // The email link opens /reset-password?token=...
    const { error } = await authClient.requestPasswordReset({
      email: parsed.data.email,
      redirectTo: "/reset-password",
    });
    setLoading(false);

    if (error) return toast.error(error.message ?? "Could not send the email. Try again later.");
    // We show the same message whether or not the email exists,
    // so nobody can use this form to find out who has an account.
    setSent(true);
  }

  return (
    <div className="grid gap-8">
      <Link href="/login" className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" /> Back to log in
      </Link>

      {sent ? (
        <div className="grid gap-4">
          <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <MailIcon className="size-6" />
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Check your email</h1>
          <p className="text-muted-foreground">
            If an account uses that address, a reset link is on its way. The link works for 1 hour.
          </p>
        </div>
      ) : (
        <>
          <div className="grid gap-2">
            <h1 className="text-3xl font-semibold tracking-tight">Reset your password</h1>
            <p className="text-muted-foreground">Enter your account email and we will send you a reset link.</p>
          </div>
          <form onSubmit={onSubmit} noValidate className="grid gap-5">
            <Field label="Email" name="email" type="email" autoComplete="email" error={error} />
            <SubmitButton loading={loading} needsJs>Send reset link</SubmitButton>
          </form>
        </>
      )}
    </div>
  );
}
