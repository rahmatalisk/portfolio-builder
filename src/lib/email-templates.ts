/**
 * HTML for every email the app sends.
 *
 * Email apps (Gmail, Outlook…) ignore most CSS, so we use simple tables and
 * inline styles. Each function returns { subject, html } ready for sendEmail().
 */

const APP_NAME = "Portfolio Builder";
const BRAND = "#1E5A44"; // moss green, same as the website
const INK = "#10241D";
const MUTED = "#5B6E66";

/** Turn characters like < and > into safe text, so visitors cannot inject HTML. */
export function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Shared wrapper: logo line, white card, footer. */
function layout(content: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;padding:0;background:#F3F6F4;font-family:Segoe UI,Helvetica,Arial,sans-serif;color:${INK};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;">
          <tr><td style="padding:0 4px 16px;font-size:15px;font-weight:700;color:${BRAND};">◐ ${APP_NAME}</td></tr>
          <tr><td style="background:#ffffff;border:1px solid #D9E3DD;border-radius:14px;padding:32px;">
            ${content}
          </td></tr>
          <tr><td style="padding:16px 4px;font-size:12px;color:${MUTED};">
            You received this email because of an action on ${APP_NAME}.
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function heading(text: string) {
  return `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;color:${INK};">${text}</h1>`;
}

function paragraph(text: string) {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${INK};">${text}</p>`;
}

function button(label: string, url: string) {
  return `<a href="${url}" style="display:inline-block;margin:8px 0 20px;padding:12px 22px;background:${BRAND};color:#ffffff;text-decoration:none;border-radius:10px;font-weight:600;font-size:15px;">${label}</a>`;
}

function smallNote(text: string) {
  return `<p style="margin:0;font-size:13px;line-height:1.5;color:${MUTED};">${text}</p>`;
}

/* ------------------------------------------------------------------ */

export function welcomeEmail(name: string, dashboardUrl: string) {
  return {
    subject: `Welcome to ${APP_NAME}`,
    html: layout(
      heading(`Welcome, ${escapeHtml(name)}!`) +
        paragraph(
          "Your account is ready. Add your projects, pick a template and publish your portfolio link when you are happy with it.",
        ) +
        button("Open my dashboard", dashboardUrl) +
        smallNote("Tip: a profile photo and three projects make a portfolio feel complete."),
    ),
  };
}

export function verifyEmailTemplate(name: string, url: string) {
  return {
    subject: "Verify your email address",
    html: layout(
      heading("Confirm your email") +
        paragraph(`Hi ${escapeHtml(name)}, click the button below to verify your email and activate your account.`) +
        button("Verify email", url) +
        smallNote("This link expires in 1 hour. If you did not sign up, you can ignore this email."),
    ),
  };
}

export function resetPasswordEmail(name: string, url: string) {
  return {
    subject: "Reset your password",
    html: layout(
      heading("Reset your password") +
        paragraph(`Hi ${escapeHtml(name)}, we received a request to reset your password.`) +
        button("Choose a new password", url) +
        smallNote("This link expires in 1 hour. If you did not ask for this, your password stays the same."),
    ),
  };
}

export function newMessageEmail(input: {
  ownerName: string;
  fromName: string;
  fromEmail: string;
  message: string;
  inboxUrl: string;
}) {
  // Visitor text is escaped, and line breaks are kept.
  const safeMessage = escapeHtml(input.message).replace(/\n/g, "<br />");
  return {
    subject: `New message from ${input.fromName}`,
    html: layout(
      heading("You have a new message") +
        paragraph(`Hi ${escapeHtml(input.ownerName)}, someone used the contact form on your portfolio.`) +
        `<div style="margin:0 0 16px;padding:16px;border-left:3px solid ${BRAND};background:#F3F6F4;border-radius:6px;">
          <p style="margin:0 0 8px;font-size:14px;font-weight:600;">${escapeHtml(input.fromName)} &lt;${escapeHtml(input.fromEmail)}&gt;</p>
          <p style="margin:0;font-size:14px;line-height:1.6;">${safeMessage}</p>
        </div>` +
        button("Open inbox", input.inboxUrl) +
        smallNote("Reply to this email to answer the visitor directly."),
    ),
  };
}
