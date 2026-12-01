/**
 * Contact form on a public portfolio.
 * Saves the message for the owner's inbox and emails the owner.
 */
"use server";

import { headers } from "next/headers";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { newMessageEmail } from "@/lib/email-templates";
import { findPortfolioByUsername, isPortfolioPublic } from "@/lib/portfolio";
import { rateLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/request";
import { findUserById } from "@/lib/users";
import { contactSchema, fieldErrors } from "@/lib/validations";
import { Message } from "@/models/Message";

export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  // What the visitor typed, so the form can show it again after an error
  // (React clears a form after its action runs).
  values?: { name: string; email: string; message: string };
};

/**
 * Called by <ContactForm> through React's useActionState.
 * `username` is bound in advance: sendContactMessage.bind(null, username)
 */
export async function sendContactMessage(
  username: string,
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Arguments come from the browser: make sure the username really is text.
  if (typeof username !== "string" || username.length > 40) return { status: "error", message: "Unknown portfolio." };

  // 1. Honeypot: a hidden field humans never fill in. Bots usually do.
  //    We pretend it worked, so the bot does not try again.
  if (formData.get("website")) return { status: "success" };

  // 2. Validate the input.
  const values = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", message: "Check the highlighted fields.", errors: fieldErrors(parsed.error), values };
  }

  // 3. Only public portfolios can receive messages.
  const portfolio = await findPortfolioByUsername(username);
  const owner = portfolio ? await findUserById(portfolio.userId) : null;
  if (!portfolio || !owner || owner.banned || !isPortfolioPublic(portfolio)) {
    return { status: "error", message: "This portfolio cannot receive messages right now.", values };
  }

  // 4. Rate limits: 5 messages per visitor per hour, 50 per portfolio per day.
  //    Check the visitor FIRST, so one spammer cannot use up the owner's daily limit.
  const visitor = hashIp(getClientIp(await headers()));
  const perVisitor = await rateLimit(`contact:${visitor}`, 5, 60 * 60);
  if (!perVisitor.ok) return { status: "error", message: "Too many messages. Please try again later.", values };
  const perOwner = await rateLimit(`contact-owner:${portfolio.userId}`, 50, 60 * 60 * 24);
  if (!perOwner.ok) return { status: "error", message: "Too many messages. Please try again later.", values };

  // 5. Save it for the owner's inbox.
  await connectDB();
  await Message.create({ userId: portfolio.userId, ...parsed.data });

  // 6. Email the owner. "Reply" in their email app goes to the visitor.
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const email = newMessageEmail({
    ownerName: owner.name,
    fromName: parsed.data.name,
    fromEmail: parsed.data.email,
    message: parsed.data.message,
    inboxUrl: `${appUrl}/dashboard/messages`,
  });
  await sendEmail({ to: owner.email, ...email, replyTo: parsed.data.email });

  return { status: "success" };
}
