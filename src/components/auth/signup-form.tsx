"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, CheckIcon, LockIcon, MailIcon, SparklesIcon, UserIcon } from "lucide-react";
import { toast } from "sonner";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { CheckInbox } from "@/components/auth/check-inbox";
import { PasswordStrength } from "@/components/auth/password-strength";
import { SocialButtons } from "@/components/auth/social-buttons";
import { authClient } from "@/lib/auth-client";
import { fieldErrors, signUpSchema } from "@/lib/validations";

export function SignUpForm({ providers }: { providers: { google: boolean; github: boolean } }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null); // email we sent the link to
  const [password, setPassword] = useState(""); // only to show the strength hint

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
    <div className="grid gap-7">
      <div className="grid gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <SparklesIcon className="size-5" aria-hidden="true" />
        </span>
        <h1 className="text-3xl font-semibold tracking-tight">Create your account</h1>
        <p className="text-muted-foreground">Free forever. Your portfolio stays a draft until you publish it.</p>
        {/* The big screen already says this on the right. */}
        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted-foreground lg:hidden">
          {["No card needed", "3 templates", "AI writing help"].map((item) => (
            <li key={item} className="inline-flex items-center gap-1.5">
              <CheckIcon className="size-4 text-primary" aria-hidden="true" /> {item}
            </li>
          ))}
        </ul>
      </div>

      <SocialButtons providers={providers} callbackURL="/dashboard" />

      <form onSubmit={onSubmit} noValidate className="grid gap-5">
        <Field label="Full name" name="name" autoComplete="name" placeholder="Your full name" icon={<UserIcon />} className="h-11 rounded-xl" error={errors.name} />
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
        <div className="grid gap-3">
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            icon={<LockIcon />}
            className="h-11 rounded-xl"
            error={errors.password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <PasswordStrength value={password} />
        </div>
        <SubmitButton loading={loading} needsJs className="mt-1 h-11 rounded-xl text-base">
          Create account <ArrowRightIcon className="transition-transform group-hover/button:translate-x-0.5" />
        </SubmitButton>
      </form>

      <p className="rounded-xl bg-muted/60 px-4 py-3 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
