/**
 * Colours for a PUBLIC portfolio.
 *
 * A portfolio has its own light/dark theme and accent colour, chosen by its
 * owner. That is separate from the dashboard theme of whoever is looking at
 * it, so templates never use the app colours. Instead the template's root
 * element gets these CSS variables, and Tailwind classes like `bg-pf-bg` or
 * `text-pf-accent-text` read them (see globals.css).
 */
import type { PortfolioTheme } from "./portfolio-config";

const PALETTES = {
  light: { bg: "#ffffff", fg: "#15191a", muted: "#5d6865", border: "#e3e8e5", card: "#f4f6f5" },
  dark: { bg: "#0e1211", fg: "#eaeeec", muted: "#9aa6a1", border: "#26302c", card: "#161c1a" },
};

/** How bright a colour is, from 0 (black) to 1 (white). */
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Black or white: whichever is readable on top of this colour. */
export function textColorOn(hex: string) {
  return luminance(hex) > 0.45 ? "#111111" : "#ffffff";
}

export function portfolioThemeStyle(theme: PortfolioTheme, accent: string): React.CSSProperties {
  const p = PALETTES[theme];
  const light = luminance(accent);

  // Accent used for TEXT must stay readable on the background:
  // darken very bright accents on white, brighten very dark accents on black.
  let accentText = accent;
  if (theme === "light" && light > 0.35) accentText = `color-mix(in oklab, ${accent} 55%, black)`;
  if (theme === "dark" && light < 0.25) accentText = `color-mix(in oklab, ${accent} 45%, white)`;

  return {
    "--pf-bg": p.bg,
    "--pf-fg": p.fg,
    "--pf-muted": p.muted,
    "--pf-border": p.border,
    "--pf-card": p.card,
    "--pf-accent": accent,
    "--pf-accent-text": accentText,
    "--pf-on-accent": textColorOn(accent), // text ON an accent background
    colorScheme: theme,
  } as React.CSSProperties;
}
