"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { CameraIcon, Loader2Icon, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { initials, PHOTO_MAX_BYTES, PHOTO_TYPES } from "@/lib/team";

type Props = {
  /** The member whose card this is (an existing member). */
  member: string;
  /** The photo saved now ("" when there is none). */
  photo: string;
  /** The access code typed in the form (admins do not need one). */
  code: string;
  isAdmin: boolean;
};

/**
 * Phone photos are often 3–8 MB, more than the 2 MB limit. A profile picture does not need
 * that many pixels, so we shrink it here (longest side 1200 px, JPEG) before sending it.
 * Returns null when the browser cannot read the image.
 */
async function shrinkPhoto(file: File): Promise<File | null> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);

    const context = canvas.getContext("2d");
    if (!context) return null;
    context.fillStyle = "#ffffff"; // a PNG with a see-through background would turn black in a JPEG
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    return blob ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : null;
  } catch {
    return null;
  }
}

/**
 * Choose or remove a member's profile photo. It goes to /api/team/photo and is saved on
 * the card as soon as it is chosen, so there is no need to press "Save card" for it.
 */
export function TeamPhotoField({ member, photo, code, isAdmin }: Props) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  // The link we just saved (or "" after removing); null means "show the saved one".
  const [shown, setShown] = useState<string | null>(null);
  const current = shown ?? photo;

  async function send(fields: Record<string, string | File>) {
    if (!isAdmin && !code) {
      setMessage({ ok: false, text: "Type the team access code first." });
      return;
    }

    setBusy(true);
    setMessage(null);
    const data = new FormData();
    data.set("member", member);
    data.set("code", code);
    for (const [key, value] of Object.entries(fields)) data.set(key, value);

    try {
      const response = await fetch("/api/team/photo", { method: "POST", body: data });
      const result: { url?: string; error?: string } = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage({ ok: false, text: result.error ?? "Upload failed. Try again." });
        return;
      }
      setShown(result.url ?? "");
      setMessage({ ok: true, text: result.url ? "Photo saved." : "Photo removed." });
      router.refresh(); // so the list on the page knows about the new photo
    } catch {
      setMessage({ ok: false, text: "Could not reach the server. Try again." });
    } finally {
      setBusy(false);
      if (input.current) input.current.value = ""; // allows choosing the same file again
    }
  }

  async function onChoose(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) return setMessage({ ok: false, text: "Use a JPG, PNG or WebP photo." });

    setBusy(true);
    setMessage(null);
    const small = await shrinkPhoto(file);
    setBusy(false);
    if (!small) return setMessage({ ok: false, text: "Could not read that photo. Try another one." });
    if (small.size > PHOTO_MAX_BYTES) return setMessage({ ok: false, text: "That photo is too large. Try a smaller one." });
    void send({ file: small });
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor="team-photo">Profile photo</Label>
      <div className="flex items-center gap-4 rounded-2xl border bg-card p-4">
        <span className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-linear-to-br from-[#1e5a44] to-[#0f221b] font-heading text-2xl font-semibold text-white/90">
          {current ? <Image src={current} alt="" fill sizes="80px" className="object-cover object-[50%_20%]" /> : initials(member)}
        </span>

        <div className="grid min-w-0 gap-2">
          <div className="flex flex-wrap gap-2">
            <input id="team-photo" ref={input} type="file" accept={PHOTO_TYPES.join(",")} className="sr-only" onChange={onChoose} disabled={busy} />
            <Button type="button" variant="outline" disabled={busy} onClick={() => input.current?.click()}>
              {busy ? <Loader2Icon className="animate-spin" /> : <CameraIcon />}
              {current ? "Change photo" : "Choose photo"}
            </Button>
            {current && (
              <Button type="button" variant="ghost" disabled={busy} onClick={() => void send({ remove: "1" })}>
                <Trash2Icon /> Remove
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground">JPG, PNG or WebP. Big photos are made smaller for you. It is saved as soon as you choose it.</p>
          {message && (
            <p role={message.ok ? "status" : "alert"} className={message.ok ? "text-sm text-primary" : "text-sm text-destructive"}>
              {message.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
