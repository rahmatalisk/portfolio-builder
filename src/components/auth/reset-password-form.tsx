"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { authClient } from "@/lib/auth-client";
import { fieldErrors, resetPasswordSchema } from "@/lib/validations";

/** `token` comes from the link in the reset email (?token=...). */
export function ResetPasswordForm({ token }: { token: string | null }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // No token (or Better Auth said it was invalid) → ask for a new link.
  if (!token) {
    return (
      <div className="grid gap-4">
        <h1 className="text-3xl font-semibold tracking-tight">This link has expired</h1>
        <p className="text-muted-foreground">Reset links work once and only for 1 hour. Ask for a new one.</p>
        <Link href="/forgot-password" className="font-medium text-primary underline-offset-4 hover:underline">
          Send a new reset link
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = resetPasswordSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    setLoading(true);
    const { error } = await authClient.resetPassword({ newPassword: parsed.data.password, token: token! });
    setLoading(false);

    if (error) return toast.error(error.message ?? "This link has expired. Ask for a new one.");
    toast.success("Password changed. Log in with your new password.");
    router.push("/login");
  }

  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Choose a new password</h1>
        <p className="text-muted-foreground">You will be logged out on your other devices.</p>
      </div>
      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <Field label="New password" name="password" type="password" autoComplete="new-password" error={errors.password} />
        <Field label="Repeat new password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
        <SubmitButton loading={loading} needsJs>Save new password</SubmitButton>
      </form>
    </div>
  );
}
