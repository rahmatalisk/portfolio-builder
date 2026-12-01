import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = { title: "Reset password" };

/**
 * The reset email links to /api/auth/reset-password/<token>.
 * Better Auth checks the token and sends the browser here with
 * ?token=<token>   (valid)   or   ?error=INVALID_TOKEN   (expired/used).
 */
export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const { token, error } = await searchParams;
  const validToken = typeof token === "string" && !error ? token : null;
  return <ResetPasswordForm token={validToken} />;
}
