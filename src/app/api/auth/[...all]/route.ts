/**
 * Every Better Auth request (/api/auth/sign-in/email, /api/auth/callback/google,
 * /api/auth/verify-email …) is handled by this one catch-all route.
 */
import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
