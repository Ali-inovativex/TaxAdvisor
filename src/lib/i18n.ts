/**
 * Lightweight i18n dictionary. Add a language by extending `Locale` and the
 * `dictionaries` map. UI chrome (nav, landing, footer, common buttons, page
 * headings) reads strings via the `useLanguage().t(key)` helper.
 */

export type Locale = "en" | "fr";

export const LOCALES: { code: Locale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "fr", label: "FR" },
];

export const DEFAULT_LOCALE: Locale = "en";

type Dictionary = Record<string, string>;

const en: Dictionary = {
  // Nav
  "nav.products": "Products",
  "nav.compare": "Compare",
  "nav.recommend": "Find My Product",
  "nav.assistant": "AI Assistant",
  "nav.admin": "Admin",
  "nav.getStarted": "Get Started",

  // Common
  "common.findMyProduct": "Find My Product",
  "common.viewAllProducts": "View All Products",
  "common.compareProducts": "Compare Products",
  "common.startWizard": "Start the Wizard",
  "common.learnMore": "Learn more",
  "common.startOver": "Start Over",
  "common.askAssistant": "Ask AI Assistant",
  "common.downloadPdf": "Download PDF",
  "common.next": "Next",
  "common.back": "Back",

  // Landing
  "landing.hero.titleA": "Find the right tax software for",
  "landing.hero.titleB": "your situation",
  "landing.hero.subtitle":
    "TaxAdvisor uses smart recommendations and an AI assistant to match you with the perfect tax filing product — whether you have a simple T4 or a complex business return.",
  "landing.stats.products": "Products",
  "landing.stats.features": "Features tracked",
  "landing.stats.steps": "Wizard steps",
  "landing.stats.ai": "Assistant powered",
  "landing.features.title": "Everything you need to decide",
  "landing.features.subtitle": "Compare, question, and chat your way to the perfect tax software.",
  "landing.how.title": "How it works",
  "landing.how.subtitle": "Three simple steps to your perfect tax product.",
  "landing.how.s1.title": "Tell us about your taxes",
  "landing.how.s1.desc": "Answer a short questionnaire about your income, deductions, and how much help you want.",
  "landing.how.s2.title": "We match the rules",
  "landing.how.s2.desc": "Our recommendation engine applies clear product rules to find the best fit for your situation.",
  "landing.how.s3.title": "Get your recommendation",
  "landing.how.s3.desc": "See your recommended product with the reasons why, plus optional upgrades and helpful warnings.",
  "landing.faq.title": "Frequently asked questions",
  "landing.cta.title": "Not sure where to start?",
  "landing.cta.subtitle": "Our recommendation wizard takes less than 2 minutes and gives you a personalised product match.",

  // Footer
  "footer.tagline": "AI-assisted tax software recommendations to help you find the perfect product for your tax situation.",
  "footer.product": "Product",
  "footer.support": "Support",
  "footer.allProducts": "All Products",
  "footer.copyright": "Fictional tax software company for demonstration purposes.",
};

const fr: Dictionary = {
  // Nav
  "nav.products": "Produits",
  "nav.compare": "Comparer",
  "nav.recommend": "Trouver mon produit",
  "nav.assistant": "Assistant IA",
  "nav.admin": "Admin",
  "nav.getStarted": "Commencer",

  // Common
  "common.findMyProduct": "Trouver mon produit",
  "common.viewAllProducts": "Voir tous les produits",
  "common.compareProducts": "Comparer les produits",
  "common.startWizard": "Lancer l'assistant",
  "common.learnMore": "En savoir plus",
  "common.startOver": "Recommencer",
  "common.askAssistant": "Demander à l'assistant IA",
  "common.downloadPdf": "Télécharger le PDF",
  "common.next": "Suivant",
  "common.back": "Retour",

  // Landing
  "landing.hero.titleA": "Trouvez le bon logiciel d'impôt pour",
  "landing.hero.titleB": "votre situation",
  "landing.hero.subtitle":
    "TaxAdvisor utilise des recommandations intelligentes et un assistant IA pour vous proposer le produit de déclaration idéal — d'un simple T4 à une déclaration d'entreprise complexe.",
  "landing.stats.products": "Produits",
  "landing.stats.features": "Fonctions suivies",
  "landing.stats.steps": "Étapes de l'assistant",
  "landing.stats.ai": "Propulsé par l'IA",
  "landing.features.title": "Tout ce qu'il faut pour décider",
  "landing.features.subtitle": "Comparez, questionnez et discutez pour trouver le logiciel d'impôt parfait.",
  "landing.how.title": "Comment ça marche",
  "landing.how.subtitle": "Trois étapes simples vers votre produit fiscal idéal.",
  "landing.how.s1.title": "Parlez-nous de vos impôts",
  "landing.how.s1.desc": "Répondez à un court questionnaire sur vos revenus, déductions et le niveau d'aide souhaité.",
  "landing.how.s2.title": "Nous appliquons les règles",
  "landing.how.s2.desc": "Notre moteur applique des règles claires pour trouver le meilleur choix pour votre situation.",
  "landing.how.s3.title": "Obtenez votre recommandation",
  "landing.how.s3.desc": "Découvrez le produit recommandé avec les raisons, les options de mise à niveau et des avertissements utiles.",
  "landing.faq.title": "Questions fréquentes",
  "landing.cta.title": "Vous ne savez pas par où commencer ?",
  "landing.cta.subtitle": "Notre assistant prend moins de 2 minutes et vous propose une recommandation personnalisée.",

  // Footer
  "footer.tagline": "Des recommandations de logiciels d'impôt assistées par IA pour trouver le produit parfait selon votre situation.",
  "footer.product": "Produit",
  "footer.support": "Soutien",
  "footer.allProducts": "Tous les produits",
  "footer.copyright": "Société de logiciels d'impôt fictive à des fins de démonstration.",
};

export const dictionaries: Record<Locale, Dictionary> = { en, fr };

export function translate(locale: Locale, key: string): string {
  return dictionaries[locale]?.[key] ?? dictionaries[DEFAULT_LOCALE][key] ?? key;
}
