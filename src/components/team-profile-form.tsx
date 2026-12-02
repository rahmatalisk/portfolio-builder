"use client";

import { startTransition, useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2Icon, InfoIcon, Trash2Icon } from "lucide-react";
import { deleteTeamMember, saveTeamProfile, type TeamProfileState } from "@/actions/team";
import { Field } from "@/components/form/field";
import { SubmitButton } from "@/components/form/submit-button";
import { TeamPhotoField } from "@/components/team-photo-field";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { NEW_MEMBER, TEAM } from "@/lib/team";

/** One member as the form needs it. */
export type TeamFormMember = {
  name: string;
  studentId: string;
  phone: string;
  photo: string;
};

const EMPTY: Omit<TeamFormMember, "name"> = { studentId: "", phone: "", photo: "" };

type Props = {
  members: TeamFormMember[];
  /** Admins skip the access code and can add / remove members. (The server checks this again.) */
  isAdmin: boolean;
  codeConfigured: boolean;
  initialMember: string;
};

/**
 * Form for /team/edit. Pick a name and the saved details appear;
 * change them and press Save. The home page shows them straight away.
 */
export function TeamProfileForm({ members, isAdmin, codeConfigured, initialMember }: Props) {
  const initial: TeamProfileState = { status: "idle" };
  const [state, formAction, pending] = useActionState(saveTeamProfile, initial);
  const [selected, setSelected] = useState(initialMember);
  const [code, setCode] = useState("");
  const [removal, setRemoval] = useState<TeamProfileState>(initial);
  const [removing, startRemoving] = useTransition();
  const errors = state.errors ?? {};

  const adding = selected === NEW_MEMBER;
  const current = members.find((member) => member.name === selected) ?? EMPTY;
  // Only members an admin added can be removed; the 8 fixed ones live in lib/team.ts.
  const removable = !adding && selected !== "" && !TEAM.some((member) => member.name === selected);

  // After a new member is added, start the boxes empty again for the next one.
  // (Done while rendering, the way the React docs suggest, instead of in an effect.)
  const [seen, setSeen] = useState(state);
  const [round, setRound] = useState(0);
  if (state !== seen) {
    setSeen(state);
    if (state.status === "success" && adding) setRound((n) => n + 1);
  }

  // We send the form ourselves instead of using <form action>. React clears a form
  // after its action finishes, which would empty the boxes (and reset the name list)
  // every time the person makes a mistake. This way their text stays.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setRemoval(initial);
    startTransition(() => formAction(data));
  }

  function handleRemove() {
    if (!window.confirm(`Remove ${selected} from the team? This cannot be undone.`)) return;
    startRemoving(async () => {
      setRemoval(await deleteTeamMember(selected));
      setSelected("");
    });
  }

  const notice = removal.status !== "idle" ? removal : state;

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-5">
      {/* Honeypot: hidden from people, bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {!isAdmin && !codeConfigured && (
        <div role="alert" className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <InfoIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            This form is switched off. Add <code className="font-mono">TEAM_ACCESS_CODE=your-secret-word</code> to <code className="font-mono">.env.local</code>{" "}
            and restart the app (on Vercel: add it under Environment Variables and redeploy). Admins can use it without a code.
          </p>
        </div>
      )}

      {notice.status === "success" && (
        <div role="status" className="flex gap-3 rounded-xl border border-primary/30 bg-primary/8 p-4 text-sm">
          <CheckCircle2Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
          <p>
            {notice.message}{" "}
            <Link href="/#team" className="font-medium text-primary underline underline-offset-4">
              See it on the home page
            </Link>
          </p>
        </div>
      )}

      <div className="grid gap-2">
        <Label htmlFor="member">{isAdmin ? "Which member?" : "Who are you?"}</Label>
        <select
          id="member"
          name="member"
          value={selected}
          onChange={(event) => {
            setSelected(event.target.value);
            setRemoval(initial);
          }}
          aria-invalid={Boolean(errors.member)}
          className="h-10 w-full rounded-lg border border-input bg-card px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm"
        >
          <option value="">Choose a name</option>
          {members.map((member) => (
            <option key={member.name} value={member.name}>
              {member.name}
            </option>
          ))}
          {isAdmin && <option value={NEW_MEMBER}>+ Add a new member</option>}
        </select>
        {errors.member && <p className="text-sm text-destructive">{errors.member}</p>}
      </div>

      {!isAdmin && (
        <Field
          label="Team access code"
          name="code"
          type="password"
          autoComplete="off"
          value={code}
          onChange={(event) => setCode(event.target.value)}
          error={errors.code}
        />
      )}

      {/* Remounted when you pick another name (or add a member), so the boxes show that person's saved details. */}
      <div key={`${selected}-${round}`} className="grid gap-5">
        {adding ? (
          <>
            <Field label="Full name of the new member" name="newName" error={errors.newName} autoComplete="off" maxLength={60} />
            <p className="-mt-2 text-sm text-muted-foreground">Add the member first, then come back to choose their profile photo.</p>
          </>
        ) : (
          selected !== "" && <TeamPhotoField member={selected} photo={current.photo} code={code} isAdmin={isAdmin} />
        )}

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Student ID"
            name="studentId"
            defaultValue={current.studentId}
            error={errors.studentId}
            placeholder="261-0322-006"
            inputMode="numeric"
            autoComplete="off"
          />
          <Field
            label="Phone number"
            name="phone"
            type="tel"
            defaultValue={current.phone}
            error={errors.phone}
            placeholder="01712345678"
            inputMode="tel"
            autoComplete="tel"
          />
        </div>
      </div>

      {state.status === "error" && !state.errors && (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      )}
      {removal.status === "error" && (
        <p role="alert" className="text-sm text-destructive">
          {removal.message}
        </p>
      )}

      <SubmitButton loading={pending} disabled={pending || (!isAdmin && !codeConfigured)}>
        {adding ? "Add to the team" : "Save card"}
      </SubmitButton>

      {isAdmin && removable && (
        <Button type="button" variant="destructive" size="lg" className="h-10 w-full" disabled={removing} onClick={handleRemove}>
          <Trash2Icon /> Remove {selected} from the team
        </Button>
      )}
    </form>
  );
}
