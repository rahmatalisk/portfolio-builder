/**
 * Sending emails. The first service that is set up in .env.local is used:
 *
 *  1. Gmail (GMAIL_USER + GMAIL_APP_PASSWORD) – free, needs no domain and
 *     reaches any address. Gmail allows only a few hundred emails a day.
 *  2. Resend (RESEND_API_KEY) – without your own verified domain it only
 *     delivers to the address you signed up to Resend with.
 *
 * With neither, we do NOT crash. Instead we print the email (and every link
 * inside it) in the terminal. That way you can still click the "verify email"
 * link while developing without any email setup.
 */
import nodemailer from "nodemailer";
import { Resend } from "resend";

const gmailUser = process.env.GMAIL_USER?.trim();
// Google shows the app password in four groups; the spaces are not part of it.
const gmailPassword = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");

const gmail =
  gmailUser && gmailPassword
    ? nodemailer.createTransport({
        service: "gmail",
        auth: { user: gmailUser, pass: gmailPassword },
        // Give up instead of leaving a visitor waiting on a stuck connection.
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 20_000,
      })
    : null;

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// Free Resend accounts without a verified domain must send from this address.
const RESEND_FROM = process.env.EMAIL_FROM ?? "Portfolio Builder <onboarding@resend.dev>";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

export async function sendEmail({ to, subject, html, replyTo }: SendEmailInput) {
  // Provider errors are logged, but never shown to the visitor.
  if (gmail) {
    try {
      // Gmail only sends as the signed-in address; we can choose the name.
      await gmail.sendMail({ from: { name: "Portfolio Builder", address: gmailUser! }, to, subject, html, replyTo });
      return { ok: true };
    } catch (error) {
      console.error("[email] Gmail error:", error instanceof Error ? error.message : error);
      return { ok: false };
    }
  }

  if (resend) {
    const { error } = await resend.emails.send({ from: RESEND_FROM, to, subject, html, replyTo });
    if (error) {
      console.error("[email] Resend error:", error.message);
      return { ok: false };
    }
    return { ok: true };
  }

  // Development fallback: log instead of sending.
  const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
  console.log(
    `\n📧 [email not sent – no email service]\n   To: ${to}\n   Subject: ${subject}\n` +
      links.map((l) => `   Link: ${l}`).join("\n") +
      "\n",
  );
  return { ok: true };
}
