import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { enabledProviders } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { safeRedirect } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;
  const nextPath = safeRedirect(next);

  // Already logged in? Skip the form.
  if (await getSession()) redirect(nextPath);

  return <LoginForm providers={enabledProviders} next={nextPath} />;
}
