"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useLanguage, useTheme } from "@/components/providers/Providers";

const NAV_LINKS = [
  { href: "/products", key: "nav.products" },
  { href: "/compare", key: "nav.compare" },
  { href: "/recommend", key: "nav.recommend" },
  { href: "/assistant", key: "nav.assistant" },
  { href: "/admin/products", key: "nav.admin" },
];

export function Navbar() {
  const pathname = usePathname();
  const { t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="gradient-brand flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-[0_6px_18px_-6px_rgba(124,58,237,0.8)] transition-transform group-hover:scale-105">
            TA
          </div>
          <span className="font-display text-lg font-bold text-slate-900">
            Tax<span className="text-gradient">Advisor</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                pathname === link.href
                  ? "text-brand-700"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              {t(link.key)}
              {pathname === link.href && (
                <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-brand-600 to-accent-500" />
              )}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={theme === "dark"}
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className={cn(
              "relative inline-flex h-7 w-12 items-center rounded-full border transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2",
              theme === "dark"
                ? "gradient-brand border-transparent"
                : "border-slate-300 bg-slate-200",
            )}
          >
            <span
              className={cn(
                "flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] shadow-md transition-transform duration-300",
                theme === "dark" ? "translate-x-6" : "translate-x-1",
              )}
            >
              {theme === "dark" ? "🌙" : "☀️"}
            </span>
          </button>

          <Link
            href="/recommend"
            className="gradient-brand hidden rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-[0_6px_18px_-8px_rgba(124,58,237,0.9)] transition-transform hover:-translate-y-0.5 sm:block"
          >
            {t("nav.getStarted")}
          </Link>
        </div>
      </nav>
    </header>
  );
}
