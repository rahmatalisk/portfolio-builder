"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircleIcon, ArrowRightIcon, LockIcon, LogInIcon, MailIcon } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { CheckInbox } from "@/components/auth/check-inbox";
import { SocialButtons } from "@/components/auth/social-buttons";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { authClient } from "@/lib/auth-client";
import { fieldErrors, loginSchema } from "@/lib/validations";

export function LoginForm({
  providers,
  next,
  socialError,
}: {
  providers: { google: boolean; github: boolean };
  next: string; // page to open after login
  socialError: string | null; // why the last Google / GitHub login failed
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [unverifiedEmail, setUnverifiedEmail] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const parsed = loginSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    setLoading(true);
    // On success Better Auth sets the session cookie and opens `callbackURL`.
    const { error } = await authClient.signIn.email({ ...parsed.data, callbackURL: next });

    if (error) {
      setLoading(false);
      // 403 = email not verified yet. Better Auth has re-sent the link.
      if (error.status === 403) return setUnverifiedEmail(parsed.data.email);
      return toast.error(error.message ?? "Email or password is wrong.");
    }
  }

  if (unverifiedEmail) return <CheckInbox email={unverifiedEmail} onBack={() => setUnverifiedEmail(null)} />;

  return (
    <div className="grid gap-7">
      <div className="grid gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LogInIcon className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-semibold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">Log in to edit your portfolio and read new messages.</p>
      </div>

      {socialError && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertDescription>{socialError}</AlertDescription>
        </Alert>
      )}

      <SocialButtons providers={providers} callbackURL={next} />

      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<MailIcon />}
          className="h-11 rounded-xl"
          error={errors.email}
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          icon={<LockIcon />}
          className="h-11 rounded-xl"
          error={errors.password}
          labelAction={
            <Link href="/forgot-password" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              Forgot password?
            </Link>
          }
        />
        <SubmitButton loading={loading} needsJs className="mt-1 h-11 rounded-xl text-base">
          Log in <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
        </SubmitButton>
      </form>

      <p className="rounded-xl bg-muted/60 px-4 py-3 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/signup" className="font-medium text-primary underline-offset-4 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
