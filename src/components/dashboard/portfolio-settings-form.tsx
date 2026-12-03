"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { updatePortfolioSettings } from "@/actions/portfolio";
import { Field } from "@/components/form/field";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { fieldErrors, portfolioSettingsSchema } from "@/lib/validations";

export function PortfolioSettingsForm({ username, isPrivate }: { username: string; isPrivate: boolean }) {
  const router = useRouter();
  const [name, setName] = useState(username);
  const [privateMode, setPrivateMode] = useState(isPrivate);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = { username: name, isPrivate: privateMode };

    const parsed = portfolioSettingsSchema.safeParse(input);
    if (!parsed.success) return setError(fieldErrors(parsed.error).username);
    setError(undefined);

    setSaving(true);
    const result = await updatePortfolioSettings(parsed.data);
    setSaving(false);

    if (!result.ok) {
      setError(result.errors?.username);
      return toast.error(result.message);
    }
    setName(parsed.data.username);
    toast.success("Portfolio settings saved.");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid max-w-md gap-6">
      <div className="grid gap-2">
        <Field
          label="Username"
          name="username"
          value={name}
          onChange={(e) => setName(e.target.value.toLowerCase())}
          error={error}
          autoComplete="off"
          spellCheck={false}
        />
        <p className="text-sm text-muted-foreground">
          Your link: <span className="font-medium text-foreground">/u/{name || "…"}</span>. Old links stop working
          when you change it.
        </p>
      </div>

      <label className="flex items-start justify-between gap-4 rounded-xl border bg-background/60 p-4">
        <span className="grid gap-1">
          <span className="font-medium">Private portfolio</span>
          <span className="text-sm text-muted-foreground">
            Hide it from everyone except you, even when it is published.
          </span>
        </span>
        <Switch checked={privateMode} onCheckedChange={setPrivateMode} className="mt-1" />
      </label>

      <Button type="submit" className="h-10 w-fit px-4 max-sm:w-full" disabled={saving}>
        {saving ? "Saving…" : "Save portfolio settings"}
      </Button>
    </form>
  );
}
