"use client";

/**
 * Contact form shown in the "Contact" section of every template.
 *
 * It uses React's useActionState: the form posts straight to the
 * sendContactMessage Server Action, and `pending` is true while it runs.
 * In the editor preview there is no username, so the form is disabled.
 */
import { useActionState } from "react";
import { CheckCircle2Icon, Loader2Icon, SendIcon } from "lucide-react";
import { sendContactMessage, type ContactState } from "@/actions/contact";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Labels = Dictionary["portfolio"];

const inputClass =
  "w-full rounded-2xl border border-pf-fg/15 bg-pf-bg/60 px-4 py-3.5 text-pf-fg backdrop-blur placeholder:text-pf-muted transition-colors focus:border-pf-accent focus:ring-4 focus:ring-pf-accent/20 focus:outline-none disabled:opacity-60 aria-invalid:border-red-500";

export function ContactForm({ username, t }: { username?: string; t: Labels }) {
  return username ? <LiveForm username={username} t={t} /> : <FormFields disabled t={t} />;
}

function LiveForm({ username, t }: { username: string; t: Labels }) {
  const [state, formAction, pending] = useActionState(sendContactMessage.bind(null, username), { status: "idle" });

  if (state.status === "success") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl bg-pf-card p-5">
        <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-pf-accent-text" />
        <div>
          <p className="font-medium">{t.sentTitle}</p>
          <p className="text-pf-muted">{t.sentBody}</p>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate>
      <FormFields pending={pending} state={state} t={t} />
    </form>
  );
}

function FormFields({ disabled, pending, state, t }: { disabled?: boolean; pending?: boolean; state?: ContactState; t: Labels }) {
  const errors = state?.errors ?? {};

  return (
    <div className="grid max-w-xl gap-4">
      {/* Honeypot: hidden from people, but bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 @xl:grid-cols-2">
        <ContactInput
          label={t.yourName}
          name="name"
          defaultValue={state?.values?.name}
          error={errors.name}
          disabled={disabled}
          autoComplete="name"
        />
        <ContactInput
          label={t.yourEmail}
          name="email"
          type="email"
          defaultValue={state?.values?.email}
          error={errors.email}
          disabled={disabled}
          autoComplete="email"
        />
      </div>

      <label className="grid gap-1.5 text-sm font-medium">
        {t.message}
        <textarea
          name="message"
          rows={5}
          maxLength={2000}
          defaultValue={state?.values?.message}
          disabled={disabled}
          aria-invalid={Boolean(errors.message)}
          className={cn(inputClass, "resize-y font-normal")}
          placeholder={t.messagePlaceholder}
        />
        {errors.message && <span className="font-normal text-red-500">{errors.message}</span>}
      </label>

      {state?.status === "error" && !state.errors && (
        <p role="alert" className="text-sm text-red-500">
          {state.message}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={disabled || pending}
          className="inline-flex items-center gap-2 rounded-full bg-linear-to-b from-[color-mix(in_oklab,var(--pf-accent),white_16%)] to-pf-accent px-6 py-3 font-medium text-pf-on-accent shadow-[inset_0_1px_0_rgb(255_255_255/0.3),0_12px_30px_-12px_var(--pf-accent)] transition-all duration-300 hover:-translate-y-0.5 disabled:opacity-60"
        >
          {pending ? <Loader2Icon className="size-4 animate-spin" /> : <SendIcon className="size-4" />}
          {pending ? t.sending : t.send}
        </button>
        {disabled && <span className="text-sm text-pf-muted">{t.formOnlyLive}</span>}
      </div>
    </div>
  );
}

function ContactInput({
  label,
  error,
  ...props
}: React.ComponentProps<"input"> & { label: string; error?: string }) {
  return (
    <label className="grid gap-1.5 text-sm font-medium">
      {label}
      <input aria-invalid={Boolean(error)} className={cn(inputClass, "font-normal")} {...props} />
      {error && <span className="font-normal text-red-500">{error}</span>}
    </label>
  );
}
