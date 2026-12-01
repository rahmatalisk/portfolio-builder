import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { enabledProviders } from "@/lib/auth";
import { getSession } from "@/lib/session";
import { safeRedirect } from "@/lib/utils";

export const metadata: Metadata = { title: "Log in" };

/**
 * A failed Google / GitHub login comes back here as ?error=<code>. Only these
 * fixed sentences are shown, never the text from the address itself.
 */
function socialErrorMessage(code: string | string[] | undefined) {
  if (!code) return null;
  if (code === "account_not_linked") {
    return "This email already has an account that is not verified yet. Log in below with the email and password, then open the verification link we send you. After that, this button will work too.";
  }
  if (code === "access_denied") return "The login was cancelled. Try again when you are ready.";
  if (code === "banned") return "This account is banned.";
  return "That login did not work. Try again, or log in with your email and password.";
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next, error } = await searchParams;
  const nextPath = safeRedirect(next);

  // Already logged in? Skip the form.
  if (await getSession()) redirect(nextPath);

  return <LoginForm providers={enabledProviders} next={nextPath} socialError={socialErrorMessage(error)} />;
}
