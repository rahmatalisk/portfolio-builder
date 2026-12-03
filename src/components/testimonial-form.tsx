"use client";

import { useActionState } from "react";
import { CheckCircle2Icon } from "lucide-react";
import { submitTestimonial, type TestimonialState } from "@/actions/testimonials";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { TextareaField } from "@/components/form/textarea-field";

/** Public form behind the secret testimonial link. */
export function TestimonialForm({ token, ownerName }: { token: string; ownerName: string }) {
  const initial: TestimonialState = { status: "idle" };
  const [state, formAction, pending] = useActionState(submitTestimonial.bind(null, token), initial);
  const errors = state.errors ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="grid justify-items-start gap-3">
        <span className="icon-chip size-12 rounded-2xl">
          <CheckCircle2Icon className="size-6" aria-hidden="true" />
        </span>
        <h2 className="font-heading text-2xl font-semibold">Thank you!</h2>
        <p className="text-muted-foreground">
          {ownerName} will read your testimonial and approve it before it appears on their portfolio.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="grid gap-5">
      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <Field label="Your name" name="name" defaultValue={state.values?.name} error={errors.name} autoComplete="name" />
      <Field
        label="Your role (optional)"
        name="role"
        defaultValue={state.values?.role}
        error={errors.role}
        placeholder="Lecturer, University of South Asia"
      />
      <TextareaField
        label="Your testimonial"
        name="message"
        rows={5}
        maxLength={600}
        defaultValue={state.values?.message}
        error={errors.message}
        placeholder={`What was it like to work or study with ${ownerName}?`}
      />
      {state.status === "error" && !state.errors && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      <SubmitButton loading={pending}>Send testimonial</SubmitButton>
    </form>
  );
}
