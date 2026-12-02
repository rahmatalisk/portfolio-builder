"use client";

/**
 * The menu button of a portfolio header on small screens.
 * The panel opens right under the header (the header is `sticky`, so
 * `top-full` means "just below it") and closes on Escape, on a click
 * outside, and after choosing a section.
 */
import { useEffect, useRef, useState } from "react";
import { MenuIcon, XIcon as CloseIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionLink } from "./section-link";

type Props = {
  links: { key: string; label: string }[];
  label: string;
  /** Classes for the round menu button. */
  buttonClassName?: string;
  /** Classes for the panel. */
  panelClassName?: string;
  /** Classes for each link in the panel. */
  linkClassName?: string;
  className?: string;
};

export function MobileMenu({ links, label, buttonClassName, panelClassName, linkClassName, className }: Props) {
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

  if (links.length === 0) return null;

  return (
    <div ref={wrapper} className={className}>
      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex size-10 items-center justify-center rounded-full border border-pf-border text-pf-fg transition-colors hover:bg-pf-card",
          buttonClassName,
        )}
      >
        {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>

      {open && (
        <nav
          aria-label={label}
          className={cn(
            "absolute inset-x-0 top-full border-b border-pf-border bg-pf-bg px-6 pt-2 pb-4 shadow-[0_24px_40px_-24px_rgb(0_0_0/0.35)]",
            panelClassName,
          )}
        >
          <ul className="grid">
            {links.map((link) => (
              <li key={link.key}>
                <SectionLink
                  target={link.key}
                  onNavigate={() => setOpen(false)}
                  className={cn("flex items-center justify-between border-b border-pf-border/60 py-3.5 text-lg font-medium last:border-0", linkClassName)}
                >
                  {link.label}
                </SectionLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
