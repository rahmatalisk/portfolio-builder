"use client";

/**
 * Light / dark mode for the whole app.
 * next-themes adds class="dark" to <html> and remembers the choice
 * in localStorage.
 */
import { ThemeProvider as NextThemesProvider } from "next-themes";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemesProvider>
  );
}
