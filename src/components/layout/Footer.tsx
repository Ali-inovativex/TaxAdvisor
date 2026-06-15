"use client";

import Link from "next/link";
import { useLanguage } from "@/components/providers/Providers";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="gradient-brand flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white shadow-[0_6px_18px_-8px_rgba(124,58,237,0.8)]">
                TA
              </div>
              <span className="font-display text-lg font-bold text-slate-900">
                Tax<span className="text-gradient">Advisor</span>
              </span>
            </div>
            <p className="mt-3 max-w-md text-sm text-slate-600">{t("footer.tagline")}</p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">{t("footer.product")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/products" className="hover:text-brand-600">{t("footer.allProducts")}</Link></li>
              <li><Link href="/compare" className="hover:text-brand-600">{t("nav.compare")}</Link></li>
              <li><Link href="/recommend" className="hover:text-brand-600">{t("nav.recommend")}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-slate-900">{t("footer.support")}</h4>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li><Link href="/assistant" className="hover:text-brand-600">{t("nav.assistant")}</Link></li>
              <li><Link href="/admin/products" className="hover:text-brand-600">{t("nav.admin")}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-8 text-center text-sm text-slate-500">
          &copy; {new Date().getFullYear()} TaxAdvisor. {t("footer.copyright")}
        </div>
      </div>
    </footer>
  );
}
