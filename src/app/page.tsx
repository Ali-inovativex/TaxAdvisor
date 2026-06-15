"use client";

import { LinkButton } from "@/components/ui/Button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { PRODUCTS } from "@/data/products";
import { FEATURES as PRODUCT_FEATURES } from "@/data/features";
import { QUESTIONS } from "@/data/questionnaire";
import { useLanguage } from "@/components/providers/Providers";

export default function LandingPage() {
  const { t } = useLanguage();

  const features = [
    { icon: "📋", titleKey: "nav.products", descKey: "landing.feature.products", href: "/products" },
    { icon: "⚖️", titleKey: "nav.compare", descKey: "landing.feature.compare", href: "/compare" },
    { icon: "🎯", titleKey: "nav.recommend", descKey: "landing.feature.recommend", href: "/recommend" },
    { icon: "🤖", titleKey: "nav.assistant", descKey: "landing.feature.assistant", href: "/assistant" },
  ];

  const featureDescriptions: Record<string, string> = {
    "landing.feature.products": "Explore our full catalog of tax software products with pricing and feature details.",
    "landing.feature.compare": "See how products stack up feature-by-feature in an easy comparison table.",
    "landing.feature.recommend": "Answer a few questions about your tax situation and get a personalised product match.",
    "landing.feature.assistant": "Chat with our simulated AI assistant for instant product recommendations and answers.",
  };

  const topProduct = PRODUCTS.find((p) => p.id === "premier") ?? PRODUCTS[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-900 to-slate-950 text-white">
        {/* Decorative layers */}
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden="true" />
        <div
          className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-500/30 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 left-1/4 h-96 w-96 rounded-full bg-accent-500/25 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:py-28 lg:px-8">
          <div className="max-w-2xl">
            <span className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-100 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-300 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-400" />
              </span>
              AI-assisted · Rule-transparent
            </span>

            <h1 className="animate-fade-up-2 mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              {t("landing.hero.titleA")}{" "}
              <span className="text-gradient-light">{t("landing.hero.titleB")}</span>
            </h1>
            <p className="animate-fade-up-3 mt-6 text-lg text-brand-100/90 sm:text-xl">
              {t("landing.hero.subtitle")}
            </p>
            <div className="animate-fade-up-4 mt-8 flex flex-wrap gap-4">
              <LinkButton href="/recommend" variant="secondary" size="lg">
                {t("common.findMyProduct")}
              </LinkButton>
              <LinkButton
                href="/products"
                variant="outline"
                size="lg"
                className="border-white/50 bg-white/15 text-white backdrop-blur hover:border-white hover:bg-white/25 hover:text-white"
              >
                {t("common.viewAllProducts")}
              </LinkButton>
            </div>
          </div>

          {/* Floating preview card */}
          <div className="animate-fade-up-3 relative hidden lg:block">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-white">
                  Live recommendation
                </span>
                <span className="rounded-full bg-accent-400/25 px-2.5 py-0.5 text-xs font-semibold text-accent-100 ring-1 ring-inset ring-accent-300/40">
                  Best match
                </span>
              </div>
              {topProduct && (
                <div className="mt-4 rounded-2xl border border-white/15 bg-white/5 p-5">
                  <div className="flex items-baseline justify-between">
                    <p className="font-display text-xl font-bold text-white">{topProduct.name}</p>
                    <p className="text-gradient-light text-2xl font-bold">
                      {topProduct.price === 0 ? "Free" : `$${topProduct.price}`}
                    </p>
                  </div>
                  <p className="mt-2 text-sm text-brand-100/80">{topProduct.description}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {topProduct.bestFor.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-medium text-brand-50"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                {[
                  { value: String(PRODUCTS.length), label: t("landing.stats.products") },
                  { value: String(PRODUCT_FEATURES.length), label: t("landing.stats.features") },
                  { value: String(QUESTIONS.length), label: t("landing.stats.steps") },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-white/10 bg-white/5 py-3">
                    <p className="text-gradient-light text-xl font-bold">{s.value}</p>
                    <p className="mt-0.5 text-[11px] text-brand-100/70">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom fade into page */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-slate-50 dark:to-[#070a14]" />
      </section>

      {/* Stats */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-12 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { value: String(PRODUCTS.length), label: t("landing.stats.products") },
            { value: String(PRODUCT_FEATURES.length), label: t("landing.stats.features") },
            { value: String(QUESTIONS.length), label: t("landing.stats.steps") },
            { value: "AI", label: t("landing.stats.ai") },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <p className="text-gradient text-4xl font-bold">{stat.value}</p>
              <p className="mt-1 text-sm text-slate-600">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features grid */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">{t("landing.features.title")}</h2>
            <p className="mt-3 text-lg text-slate-600">{t("landing.features.subtitle")}</p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.titleKey} hover className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-accent-100 text-3xl ring-1 ring-inset ring-brand-200/60">
                  {feature.icon}
                </div>
                <CardHeader className="mb-0 mt-4">
                  <CardTitle>{t(feature.titleKey)}</CardTitle>
                  <CardDescription>{featureDescriptions[feature.descKey]}</CardDescription>
                </CardHeader>
                <LinkButton href={feature.href} variant="ghost" size="sm" className="mt-4">
                  {t("common.learnMore")} →
                </LinkButton>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">{t("landing.how.title")}</h2>
            <p className="mt-3 text-lg text-slate-600">{t("landing.how.subtitle")}</p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[
              { step: "1", title: t("landing.how.s1.title"), description: t("landing.how.s1.desc") },
              { step: "2", title: t("landing.how.s2.title"), description: t("landing.how.s2.desc") },
              { step: "3", title: t("landing.how.s3.title"), description: t("landing.how.s3.desc") },
            ].map((item) => (
              <div key={item.step} className="relative">
                <div className="gradient-brand flex h-14 w-14 items-center justify-center rounded-2xl font-display text-xl font-bold text-white shadow-[0_10px_28px_-10px_rgba(124,58,237,0.8)]">
                  {item.step}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">{t("landing.faq.title")}</h2>
          </div>

          <div className="mt-10 space-y-4">
            {[
              {
                q: "How does the recommendation work?",
                a: "We use a transparent, rule-based engine. Your answers map to product features, and rules are applied in priority order — from corporate filing down to a simple free return.",
              },
              {
                q: "Is the AI assistant a real AI?",
                a: "It's a simulated assistant that uses the same product data and rules as the wizard. It answers product-selection questions without requiring an external API key, and it won't invent features it has no data for.",
              },
              {
                q: "Are prices in CAD?",
                a: "Yes, all prices are shown in Canadian dollars (CAD).",
              },
              {
                q: "Is this real tax advice?",
                a: "No. TaxAdvisor provides general product guidance only and is not tax, legal, or financial advice.",
              },
            ].map((item) => (
              <details key={item.q} className="group rounded-xl border border-slate-200 bg-white p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium text-slate-900">
                  {item.q}
                  <span className="ml-4 text-brand-600 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-slate-600">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-800 to-slate-950 px-6 py-16 text-center shadow-2xl sm:px-12">
            <div className="absolute inset-0 bg-grid opacity-40" aria-hidden="true" />
            <div
              className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent-500/30 blur-3xl"
              aria-hidden="true"
            />
            <div
              className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-brand-400/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <h2 className="text-3xl font-bold text-white sm:text-4xl">{t("landing.cta.title")}</h2>
              <p className="mt-3 text-lg text-brand-100/90">{t("landing.cta.subtitle")}</p>
              <LinkButton href="/recommend" variant="secondary" size="lg" className="mt-8">
                {t("common.startWizard")}
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
