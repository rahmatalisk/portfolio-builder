/**
 * Better Auth – browser client.
 *
 * Client Components call these functions, e.g.
 *   authClient.signIn.email({ email, password })
 *   authClient.signIn.social({ provider: "google" })
 * They send requests to /api/auth/* on our own server.
 */
import { createAuthClient } from "better-auth/react";
import { adminClient } from "better-auth/client/plugins";

export const authClient = createAuthClient({
  plugins: [adminClient()],
});

export const { useSession, signOut } = authClient;
