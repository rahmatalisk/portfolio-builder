"use client";

/**
 * The menu button of the home page header on screens too small for the links.
 * The panel opens right under the (sticky) header and closes on Escape, on a
 * click outside and after choosing a link.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRightIcon, MenuIcon, XIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  links: { href: string; label: string }[];
  label: string;
  /** The main button at the bottom of the panel. */
  action: { href: string; label: string };
  /** A quieter second button under it (log in). */
  secondary?: { href: string; label: string };
  className?: string;
};

export function MobileNav({ links, label, action, secondary, className }: Props) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <div ref={wrapper} className={className}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-9 items-center justify-center rounded-lg border bg-card text-foreground transition-colors hover:bg-secondary focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        {open ? <XIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {open && (
        <nav
          aria-label={label}
          className="absolute inset-x-0 top-full border-b bg-background px-6 pt-2 pb-5 shadow-[0_24px_40px_-24px_rgb(16_36_29/0.35)] duration-200 animate-in fade-in slide-in-from-top-2"
        >
          <ul className="grid">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between border-b py-3.5 text-lg font-medium last:border-0"
                >
                  {link.label}
                  <ArrowRightIcon className="size-4 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 grid gap-2">
            <Link href={action.href} className={cn(buttonVariants({ size: "lg" }), "h-11 w-full text-base")}>
              {action.label}
            </Link>
            {secondary && (
              <Link href={secondary.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "h-11 w-full bg-card text-base")}>
                {secondary.label}
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
