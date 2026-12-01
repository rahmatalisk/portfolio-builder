/**
 * Sending emails with Resend (free plan).
 *
 * If RESEND_API_KEY is missing we do NOT crash. Instead we print the email
 * (and every link inside it) in the terminal. That way you can still click
 * the "verify email" link while developing without any email setup.
 */
import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

// Free Resend accounts without a verified domain must send from this address,
// and can only deliver to the email you signed up to Resend with.
const FROM = process.env.EMAIL_FROM ?? "Portfolio Builder <onboarding@resend.dev>";

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

export async function sendEmail({ to, subject, html, replyTo }: SendEmailInput) {
  // Development fallback: log instead of sending.
  if (!resend) {
    const links = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
    console.log(
      `\n📧 [email not sent – no RESEND_API_KEY]\n   To: ${to}\n   Subject: ${subject}\n` +
        links.map((l) => `   Link: ${l}`).join("\n") +
        "\n",
    );
    return { ok: true };
  }

  const { error } = await resend.emails.send({ from: FROM, to, subject, html, replyTo });

  if (error) {
    // Log the problem but never show provider errors to the visitor.
    console.error("[email] Resend error:", error.message);
    return { ok: false };
  }
  return { ok: true };
}
