"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/form/field";
import { authClient } from "@/lib/auth-client";
import { changePasswordSchema, fieldErrors, updateNameSchema } from "@/lib/validations";

/** A titled block on the settings page. */
export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="grid gap-6 border-t py-8 first:border-t-0 first:pt-0 md:grid-cols-[14rem_1fr]">
      <div className="grid content-start gap-1">
        <h2 className="text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export function NameForm({ name }: { name: string }) {
  const router = useRouter();
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = updateNameSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) return setError(fieldErrors(parsed.error).name);
    setError(undefined);

    setSaving(true);
    const { error } = await authClient.updateUser({ name: parsed.data.name });
    setSaving(false);

    if (error) return toast.error(error.message ?? "Could not save your name.");
    toast.success("Name saved.");
    router.refresh(); // reload server data so the sidebar shows the new name
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-md gap-4">
      <Field label="Full name" name="name" defaultValue={name} autoComplete="name" error={error} />
      <Button type="submit" className="h-9 w-fit px-4" disabled={saving}>
        {saving ? "Saving…" : "Save name"}
      </Button>
    </form>
  );
}

export function ChangePasswordForm() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const parsed = changePasswordSchema.safeParse(Object.fromEntries(new FormData(form)));
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});

    setSaving(true);
    const { error } = await authClient.changePassword({
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
      revokeOtherSessions: true, // log out other devices for safety
    });
    setSaving(false);

    if (error) return toast.error(error.message ?? "Could not change the password.");
    toast.success("Password changed. Other devices were logged out.");
    form.reset();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-md gap-4">
      <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" error={errors.currentPassword} />
      <Field label="New password" name="newPassword" type="password" autoComplete="new-password" error={errors.newPassword} />
      <Field label="Repeat new password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />
      <Button type="submit" className="h-9 w-fit px-4" disabled={saving}>
        {saving ? "Saving…" : "Change password"}
      </Button>
    </form>
  );
}

export function SignOutEverywhere() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onClick() {
    setBusy(true);
    await authClient.revokeSessions(); // deletes every session, including this one
    router.push("/login");
    router.refresh();
  }

  return (
    <Button variant="outline" className="h-9 px-4" onClick={onClick} disabled={busy}>
      {busy ? "Logging out…" : "Log out on all devices"}
    </Button>
  );
}

/**
 * Permanently deletes the account and all portfolio data.
 * Password users must type their password; Google/GitHub users must have
 * logged in recently (Better Auth's "fresh session" rule).
 */
export function DeleteAccount({ hasPassword }: { hasPassword: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onDelete() {
    if (!window.confirm("Delete your account, portfolio, posts and messages forever? This cannot be undone.")) return;
    setBusy(true);
    const { error } = await authClient.deleteUser(hasPassword ? { password } : {});
    setBusy(false);

    if (error) {
      // "Session expired" means: log out and in again, then retry.
      return toast.error(error.message ?? "Could not delete the account.");
    }
    toast.success("Your account was deleted.");
    router.push("/");
    router.refresh();
  }

  return (
    <div className="grid max-w-md gap-4">
      {hasPassword && (
        <Field
          label="Type your password to confirm"
          name="delete-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      )}
      <Button variant="destructive" className="h-9 w-fit px-4" onClick={onDelete} disabled={busy || (hasPassword && !password)}>
        {busy ? "Deleting…" : "Delete my account"}
      </Button>
    </div>
  );
}