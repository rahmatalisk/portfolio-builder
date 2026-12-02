"use client";

import { useState } from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { GitHubIcon, GoogleIcon } from "@/components/icons";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Provider = "google" | "github";

/**
 * "Continue with Google / GitHub" buttons.
 * Only providers that have keys in .env.local are shown.
 */
export function SocialButtons({
  providers,
  callbackURL,
}: {
  providers: Record<Provider, boolean>;
  callbackURL: string;
}) {
  const [loading, setLoading] = useState<Provider | null>(null);

  if (!providers.google && !providers.github) return null;

  // One button fills the whole row; two buttons share it.
  const both = providers.google && providers.github;

  async function signIn(provider: Provider) {
    setLoading(provider);
    // Better Auth sends the browser to Google/GitHub, then back to callbackURL.
    const { error } = await authClient.signIn.social({
      provider,
      callbackURL,
      errorCallbackURL: "/login",
    });
    if (error) {
      toast.error(error.message ?? "Could not start the login. Try again.");
      setLoading(null);
    }
  }

  return (
    <div className="grid gap-3">
      <div className={cn("grid gap-3", both ? "grid-cols-2" : "grid-cols-1")}>
        {providers.google && (
          <Button variant="outline" size="lg" className="h-11 rounded-xl bg-card text-sm" disabled={loading !== null} onClick={() => signIn("google")}>
            {loading === "google" ? <Loader2Icon className="animate-spin" /> : <GoogleIcon />}
            {both ? "Google" : "Continue with Google"}
          </Button>
        )}
        {providers.github && (
          <Button variant="outline" size="lg" className="h-11 rounded-xl bg-card text-sm" disabled={loading !== null} onClick={() => signIn("github")}>
            {loading === "github" ? <Loader2Icon className="animate-spin" /> : <GitHubIcon />}
            {both ? "GitHub" : "Continue with GitHub"}
          </Button>
        )}
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or with email
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  );
}
