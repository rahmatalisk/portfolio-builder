"use client";

/**
 * Header links of a portfolio on a wide screen. The link of the section you
 * are reading is marked with `aria-current="location"`, which each template
 * styles with `aria-[current=location]:` classes.
 *
 * "Which section am I in?" is worked out on scroll: the last section whose top
 * has passed a line a little below the header. It works on the public page
 * (the window scrolls) and in the editor preview (a box inside the page scrolls).
 */
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SectionLink } from "./section-link";

/** The element that scrolls the portfolio: the nearest scrolling parent, else the window. */
function scrollParent(element: Element): HTMLElement | Window {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return window;
}

export function HeaderNav({
  links,
  label,
  className,
  linkClassName,
}: {
  links: { key: string; label: string }[];
  label: string;
  className?: string;
  linkClassName?: string;
}) {
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const root = nav.current?.closest("[data-pf-root]");
    if (!root) return;
    const scroller = scrollParent(root);
    let frame = 0;

    const update = () => {
      frame = 0;
      // 10rem below the top of the scrolling area (the header is 4rem tall, and a section
      // you jumped to stops about 6rem from the top).
      const line = (scroller instanceof Window ? 0 : scroller.getBoundingClientRect().top) + 160;
      let current: string | null = null;
      for (const link of links) {
        const section = root.querySelector(`[id="${link.key}"]`);
        if (section && section.getBoundingClientRect().top <= line) current = link.key;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [links]);

  if (links.length === 0) return null;
  return (
    <nav ref={nav} aria-label={label} className={className}>
      <ul className="flex items-center gap-1">
        {links.map((link) => (
          <li key={link.key}>
            <SectionLink
              target={link.key}
              aria-current={active === link.key ? "location" : undefined}
              className={cn("block rounded-full px-3 py-1.5 text-sm transition-colors", linkClassName)}
            >
              {link.label}
            </SectionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
