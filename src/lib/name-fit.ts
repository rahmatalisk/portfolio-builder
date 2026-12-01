/**
 * Estimating how wide a person's name is, so it can be sized to stay on ONE
 * line. Letters have different widths: capitals, "M" and "W" are wider and a
 * space is narrow. The numbers were measured with the site's heading font.
 */

/** Longer than this (about 24 letters) a name is allowed to wrap instead. */
export const LONGEST_ONE_LINE = 28;

export function nameWidthUnits(name: string) {
  let units = 0;
  for (const letter of name) {
    if (letter === " ") units += 0.55;
    else if (/[MW]/.test(letter)) units += 1.6;
    else if (/[mw]/.test(letter)) units += 1.45;
    else if (/[A-Z]/.test(letter)) units += 1.2;
    else if (/[ঀ-৿]/.test(letter)) units += 1.25; // Bangla
    else units += 1;
  }
  return units;
}
