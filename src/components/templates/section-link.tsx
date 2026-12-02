"use client";

/**
 * A link to another part of the SAME portfolio (`#projects`).
 *
 * A plain `#projects` link scrolls the whole browser window. In the editor
 * that window is the editor page itself, so the preview would not move
 * properly. Instead we scroll only inside the portfolio. On the public page
 * the result looks the same as a normal anchor link.
 */
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"a">, "href"> & {
  /** The section id (`projects`), or `top` for the very beginning. */
  target: string;
  /** Called after we scrolled, e.g. to close the phone menu. */
  onNavigate?: () => void;
};

export function SectionLink({ target, onNavigate, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      href={`#${target}`}
      onClick={(event) => {
        onClick?.(event);
        const plainClick = event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
        if (event.defaultPrevented || !plainClick) return;

        const root = event.currentTarget.closest("[data-pf-root]");
        const element = target === "top" ? root : root?.querySelector(`[id="${target}"]`);
        if (!element) return; // let the browser handle it

        event.preventDefault();
        const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        element.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
        onNavigate?.();
      }}
    />
  );
}
