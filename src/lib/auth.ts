/**
 * Better Auth – server configuration.
 *
 * Better Auth gives us, for free:
 *  - email + password sign up / login (passwords hashed with scrypt)
 *  - Google and GitHub login (OAuth)
 *  - email verification and password reset tokens
 *  - sessions stored in MongoDB (httpOnly cookies in the browser)
 *  - rate limiting on login / sign up
 *  - user roles and banning (the `admin` plugin)
 *
 * All auth endpoints live under /api/auth/* (see src/app/api/auth/[...all]).
 */
import { ObjectId } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins/admin";
import { authDb } from "./db";
import { sendEmail } from "./email";
import { resetPasswordEmail, verifyEmailTemplate, welcomeEmail } from "./email-templates";
import { deleteUserData } from "./user-data";
import { passwordSchema, signUpSchema, updateNameSchema } from "./validations";

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

/**
 * Emails listed in ADMIN_EMAILS get the "admin" role, but only after the owner
 * of the mailbox has proved it: by signing up with Google / GitHub, or by
 * setting a password through "Forgot password". Typing an email address into
 * the sign-up form is not proof – anyone can type somebody else's.
 */
const adminEmails = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const isAdminEmail = (email: string) => adminEmails.includes(email.toLowerCase());

/**
 * Runs after a password reset worked. Only someone who can read the mailbox
 * gets here, the password is now one they chose and older sessions are gone,
 * so an admin email can safely get its role.
 */
async function makeAdminAfterReset(user: { id: string; email: string; emailVerified: boolean }) {
  if (!isAdminEmail(user.email) || !ObjectId.isValid(user.id)) return;
  const userId = new ObjectId(user.id);

  // Whoever created a still unverified account may have connected their own
  // social login to it. Remove those, so only the new password can open it.
  if (!user.emailVerified) {
    await authDb.collection("account").deleteMany({ userId, providerId: { $ne: "credential" } });
  }
  await authDb.collection("user").updateOne({ _id: userId }, { $set: { role: "admin" } });
}

/** Social login is only switched on when its keys exist in .env.local. */
export const enabledProviders = {
  google: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  github: Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET),
};

async function sendWelcome(user: { name: string; email: string }) {
  const email = welcomeEmail(user.name, `${appUrl}/dashboard`);
  await sendEmail({ to: user.email, ...email });
}

export const auth = betterAuth({
  appName: "Portfolio Builder",
  baseURL: process.env.BETTER_AUTH_URL ?? appUrl,
  secret: process.env.BETTER_AUTH_SECRET,

  // Store users, sessions and tokens in our MongoDB database.
  database: mongodbAdapter(authDb),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true, // cannot log in before clicking the email link
    minPasswordLength: 8,
    revokeSessionsOnPasswordReset: true, // log out other devices after a reset
    sendResetPassword: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...resetPasswordEmail(user.name, url) });
    },
    onPasswordReset: async ({ user }) => {
      await makeAdminAfterReset(user);
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true, // re-send the link if an unverified user tries to log in
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmail({ to: user.email, ...verifyEmailTemplate(user.name, url) });
    },
    // Email/password users get the welcome email once they are verified.
    afterEmailVerification: async (user) => {
      await sendWelcome(user);
    },
  },

  socialProviders: {
    ...(enabledProviders.google && {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID!,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      },
    }),
    ...(enabledProviders.github && {
      github: {
        clientId: process.env.GITHUB_CLIENT_ID!,
        clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      },
    }),
  },

  // Users can delete their own account (Settings). Our app data is removed
  // first, then Better Auth deletes the user, sessions and logins.
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: async (user) => {
        await deleteUserData(user.id);
      },
    },
  },

  // If someone signed up with email and later uses Google with the same
  // email, connect both logins to one account instead of failing.
  // Only Google is "trusted" because Google always verifies emails.
  account: {
    accountLinking: { enabled: true, trustedProviders: ["google"] },
  },

  // Rate limiting: stored in MongoDB so it works on Vercel's many servers.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60, // seconds
    max: 100, // default: 100 requests per minute per IP
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 300, max: 3 },
      "/send-verification-email": { window: 300, max: 3 },
    },
  },

  // Server-side checks with the SAME Zod rules the forms use. The browser
  // checks are only for speed; anyone can call /api/auth/* directly.
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;
      let problem: string | undefined;

      if (ctx.path === "/sign-up/email") {
        const result = signUpSchema.safeParse(body);
        if (!result.success) problem = result.error.issues[0].message;
      }
      if (ctx.path === "/update-user" && "name" in body) {
        const result = updateNameSchema.safeParse({ name: body.name });
        if (!result.success) problem = result.error.issues[0].message;
      }
      if (ctx.path === "/reset-password" || ctx.path === "/change-password") {
        const result = passwordSchema.safeParse(body.newPassword);
        if (!result.success) problem = result.error.issues[0].message;
      }

      if (problem) throw new APIError("BAD_REQUEST", { message: problem });
    }),
  },

  databaseHooks: {
    user: {
      create: {
        // Runs before a new user is saved. Google / GitHub users arrive with a
        // verified email, so an admin email gets its role at once. Email +
        // password sign-ups are not verified yet (see makeAdminAfterReset).
        before: async (user) => {
          const isAdmin = user.emailVerified && isAdminEmail(user.email);
          return { data: isAdmin ? { ...user, role: "admin" } : user };
        },
        // Google / GitHub users are verified already, so welcome them now.
        after: async (user) => {
          if (user.emailVerified) await sendWelcome(user);
        },
      },
    },
  },

  plugins: [
    admin(), // adds role, banned, banReason fields + admin endpoints
    nextCookies(), // lets Server Actions set auth cookies (keep this last)
  ],
});

export type Session = typeof auth.$Infer.Session;
export type SessionUser = Session["user"];
