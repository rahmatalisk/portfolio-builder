"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ImageIcon, Loader2Icon, Trash2Icon, UploadIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * Pick an image → send it to /api/upload → get back a Cloudinary URL.
 * The parent stores the URL in the portfolio (it is saved with "Save").
 */
export function ImageUpload({
  value,
  onChange,
  shape = "wide",
  label,
}: {
  value: string;
  onChange: (url: string) => void;
  shape?: "round" | "wide";
  label: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function onFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow choosing the same file again
    if (!file) return;

    // Quick check in the browser; the server checks again.
    if (file.size > 2 * 1024 * 1024) return toast.error("Image must be 2 MB or smaller.");

    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    const response = await fetch("/api/upload", { method: "POST", body });
    const result = (await response.json()) as { url?: string; error?: string };
    setUploading(false);

    if (!response.ok || !result.url) return toast.error(result.error ?? "Upload failed.");
    onChange(result.url);
    toast.success("Image uploaded. Save to keep it.");
  }

  return (
    <div className="flex items-center gap-4">
      <div
        className={cn(
          "relative flex shrink-0 items-center justify-center overflow-hidden border bg-muted text-muted-foreground",
          shape === "round" ? "size-20 rounded-full" : "aspect-video w-36 rounded-lg",
        )}
      >
        {value ? (
          <Image src={value} alt="" fill sizes="160px" className="object-cover" />
        ) : (
          <ImageIcon className="size-6" />
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70">
            <Loader2Icon className="size-5 animate-spin" />
          </div>
        )}
      </div>

      <div className="grid gap-2">
        <p className="text-sm font-medium">{label}</p>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()} disabled={uploading}>
            <UploadIcon /> {value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button type="button" variant="ghost" size="sm" onClick={() => onChange("")} disabled={uploading}>
              <Trash2Icon /> Remove
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">JPG, PNG, WebP or GIF, up to 2 MB.</p>
      </div>

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={onFileChosen} />
    </div>
  );
}
