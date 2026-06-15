import type { FeatureCategory, FeatureMeta, SupportFeatureKey } from "@/lib/types";

/**
 * Display metadata for every support feature.
 *
 * This is the single source of truth for feature labels, descriptions and
 * grouping. The products page, comparison table, wizard and admin page all read
 * from here, so feature wording is never duplicated inside components.
 */
export const FEATURES: FeatureMeta[] = [
  // Income
  { key: "salaryIncome", label: "Salary / employment income", description: "T4 employment income from an employer.", category: "Income" },
  { key: "studentIncome", label: "Student income", description: "Scholarships, bursaries and tuition credits.", category: "Income" },
  { key: "investmentIncome", label: "Investment income", description: "Interest and dividend income (T3/T5).", category: "Income" },
  { key: "capitalGains", label: "Capital gains", description: "Gains from selling stocks, crypto or property.", category: "Income" },
  { key: "foreignIncome", label: "Foreign income", description: "Income earned outside the country.", category: "Income" },
  { key: "rentalIncome", label: "Rental income", description: "Income from renting out property.", category: "Income" },
  { key: "freelanceIncome", label: "Freelance income", description: "Income from freelance or contract work.", category: "Income" },
  { key: "gigWorkIncome", label: "Gig work income", description: "Rideshare, delivery and other gig platforms.", category: "Income" },

  // Deductions & Credits
  { key: "medicalExpenses", label: "Medical expenses", description: "Claim eligible medical expense credits.", category: "Deductions & Credits" },
  { key: "donations", label: "Donations", description: "Charitable donation tax credits.", category: "Deductions & Credits" },
  { key: "employmentExpenses", label: "Employment expenses", description: "Expenses you paid to earn employment income.", category: "Deductions & Credits" },

  // Self-Employed
  { key: "businessExpenses", label: "Business expenses", description: "Deduct expenses for self-employment or a business.", category: "Self-Employed" },
  { key: "homeOfficeExpenses", label: "Home office expenses", description: "Claim a portion of home costs for a workspace.", category: "Self-Employed" },
  { key: "vehicleExpenses", label: "Vehicle expenses", description: "Deduct vehicle costs used to earn income.", category: "Self-Employed" },

  // Support & Service
  { key: "expertHelp", label: "Expert help", description: "On-demand help from a tax expert.", category: "Support & Service" },
  { key: "fullService", label: "Full service filing", description: "A tax expert prepares and files for you.", category: "Support & Service" },

  // Corporate
  { key: "corporateFiling", label: "Corporate filing", description: "File a corporate (T2) tax return.", category: "Corporate" },
  { key: "nilCorporateReturn", label: "Nil corporate return", description: "File a zero-activity corporate return.", category: "Corporate" },
];

/** Quick lookup of a feature's metadata by key. */
export const FEATURE_MAP: Record<SupportFeatureKey, FeatureMeta> = FEATURES.reduce(
  (acc, feature) => {
    acc[feature.key] = feature;
    return acc;
  },
  {} as Record<SupportFeatureKey, FeatureMeta>,
);

/** Ordered list of categories for grouped rendering. */
export const FEATURE_CATEGORIES: FeatureCategory[] = [
  "Income",
  "Deductions & Credits",
  "Self-Employed",
  "Support & Service",
  "Corporate",
];

/** All feature keys grouped by their category, preserving definition order. */
export function featuresByCategory(): Record<FeatureCategory, FeatureMeta[]> {
  const grouped = {} as Record<FeatureCategory, FeatureMeta[]>;
  for (const category of FEATURE_CATEGORIES) grouped[category] = [];
  for (const feature of FEATURES) grouped[feature.category].push(feature);
  return grouped;
}

/** Human label for a feature key (falls back to the raw key). */
export function featureLabel(key: SupportFeatureKey): string {
  return FEATURE_MAP[key]?.label ?? key;
}
