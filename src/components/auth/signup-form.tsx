"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { CheckInbox } from "@/components/auth/check-inbox";
import { SocialButtons } from "@/components/auth/social-buttons";
import { authClient } from "@/lib/auth-client";
import { fieldErrors, signUpSchema } from "@/lib/validations";

export function SignUpForm({ providers }: { providers: { google: boolean; github: boolean } }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null); // email we sent the link to

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // 1. Validate in the browser with the same Zod schema the server uses.
    const parsed = signUpSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    // 2. Create the account. Better Auth hashes the password and emails a link.
    setLoading(true);
    const { error } = await authClient.signUp.email({
      ...parsed.data,
      callbackURL: "/dashboard", // where the verification link sends the user
    });
    setLoading(false);

    if (error) return toast.error(error.message ?? "Could not create the account.");
    setSentTo(parsed.data.email);
  }

  if (sentTo) return <CheckInbox email={sentTo} onBack={() => setSentTo(null)} />;

  return (
    <div className="grid gap-8">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-muted-foreground">Free forever. Your portfolio stays a draft until you publish it.</p>
      </div>

      <SocialButtons providers={providers} callbackURL="/dashboard" />

      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <Field label="Full name" name="name" autoComplete="name" error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          error={errors.password}
          placeholder="8+ characters, letters and numbers"
        />
        <SubmitButton loading={loading}>Create account</SubmitButton>
      </form>

      <p className="text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
