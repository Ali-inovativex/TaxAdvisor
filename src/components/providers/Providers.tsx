"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DEFAULT_LOCALE, translate, type Locale } from "@/lib/i18n";

/* -------------------------------------------------------------------------- */
/*                              Theme context                                  */
/* -------------------------------------------------------------------------- */

type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

/* -------------------------------------------------------------------------- */
/*                              Language context                               */
/* -------------------------------------------------------------------------- */

type LanguageContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

/* -------------------------------------------------------------------------- */
/*                              Provider                                       */
/* -------------------------------------------------------------------------- */

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);

  // Hydrate from the values applied by the pre-paint script / localStorage.
  useEffect(() => {
    const storedTheme = (localStorage.getItem("theme") as Theme | null) ?? null;
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(storedTheme ?? (isDark ? "dark" : "light"));

    const storedLocale = (localStorage.getItem("locale") as Locale | null) ?? null;
    if (storedLocale) setLocaleState(storedLocale);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      localStorage.setItem("theme", next);
      return next;
    });
  }, []);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    localStorage.setItem("locale", next);
    document.documentElement.lang = next;
  }, []);

  const t = useCallback((key: string) => translate(locale, key), [locale]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <LanguageContext.Provider value={{ locale, setLocale, t }}>{children}</LanguageContext.Provider>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used within Providers");
  return ctx;
}
