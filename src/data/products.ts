import type { Product, SupportFeatures } from "@/lib/types";

/**
 * ---------------------------------------------------------------------------
 *  PRODUCT CATALOG
 * ---------------------------------------------------------------------------
 *  This is the single structured source of truth for products. UI components
 *  never hardcode product details — they read from here (or the /api/products
 *  endpoint which serves this same data). Each product satisfies the `Product`
 *  type in `src/lib/types.ts`.
 * ---------------------------------------------------------------------------
 */

/** Helper: build a `supports` object, defaulting every feature to `false`. */
function supports(overrides: Partial<SupportFeatures>): SupportFeatures {
  return {
    salaryIncome: false,
    studentIncome: false,
    medicalExpenses: false,
    donations: false,
    employmentExpenses: false,
    investmentIncome: false,
    capitalGains: false,
    foreignIncome: false,
    rentalIncome: false,
    freelanceIncome: false,
    gigWorkIncome: false,
    businessExpenses: false,
    homeOfficeExpenses: false,
    vehicleExpenses: false,
    expertHelp: false,
    fullService: false,
    corporateFiling: false,
    nilCorporateReturn: false,
    ...overrides,
  };
}

export const PRODUCTS: Product[] = [
  {
    id: "free",
    name: "Free",
    price: 0,
    currency: "CAD",
    description:
      "A no-cost option for users with a simple personal tax situation and basic tax slips.",
    bestFor: ["Simple personal returns", "Students", "Basic tax slips"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
    }),
  },
  {
    id: "deluxe",
    name: "Deluxe",
    price: 30,
    currency: "CAD",
    description:
      "For users with common deductions and expenses such as medical costs, donations and employment expenses.",
    bestFor: ["Common deductions", "Medical & donations", "Employment expenses"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
      medicalExpenses: true,
      donations: true,
      employmentExpenses: true,
    }),
  },
  {
    id: "premier",
    name: "Premier",
    price: 50,
    currency: "CAD",
    description:
      "Built for users with investments, rental income, capital gains or foreign income.",
    bestFor: ["Investors", "Landlords", "Capital gains & foreign income"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
      medicalExpenses: true,
      donations: true,
      employmentExpenses: true,
      investmentIncome: true,
      capitalGains: true,
      foreignIncome: true,
      rentalIncome: true,
    }),
  },
  {
    id: "self-employed",
    name: "Self-Employed",
    price: 70,
    currency: "CAD",
    description:
      "For freelancers, contractors, gig workers and sole proprietors who track business income and expenses.",
    bestFor: ["Freelancers & contractors", "Gig workers", "Sole proprietors"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
      medicalExpenses: true,
      donations: true,
      investmentIncome: true,
      rentalIncome: true,
      freelanceIncome: true,
      gigWorkIncome: true,
      businessExpenses: true,
      homeOfficeExpenses: true,
      vehicleExpenses: true,
    }),
  },
  {
    id: "expert-assist",
    name: "Expert Assist",
    price: 120,
    currency: "CAD",
    description:
      "File yourself with help from a tax expert — chat, video call and an expert review before you file.",
    bestFor: ["Want expert help", "All personal tax situations", "Review before filing"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
      medicalExpenses: true,
      donations: true,
      employmentExpenses: true,
      investmentIncome: true,
      capitalGains: true,
      foreignIncome: true,
      rentalIncome: true,
      freelanceIncome: true,
      gigWorkIncome: true,
      businessExpenses: true,
      homeOfficeExpenses: true,
      vehicleExpenses: true,
      expertHelp: true,
    }),
  },
  {
    id: "expert-full-service",
    name: "Expert Full Service",
    price: 250,
    currency: "CAD",
    description:
      "Upload your documents and a tax expert prepares and files your return for you, with progress tracking.",
    bestFor: ["Hands-off filing", "Expert prepares & files", "All personal tax situations"],
    supports: supports({
      salaryIncome: true,
      studentIncome: true,
      medicalExpenses: true,
      donations: true,
      employmentExpenses: true,
      investmentIncome: true,
      capitalGains: true,
      foreignIncome: true,
      rentalIncome: true,
      freelanceIncome: true,
      gigWorkIncome: true,
      businessExpenses: true,
      homeOfficeExpenses: true,
      vehicleExpenses: true,
      expertHelp: true,
      fullService: true,
    }),
  },
  {
    id: "business-corporate",
    name: "Business Corporate",
    price: 400,
    currency: "CAD",
    description:
      "Corporate tax return filing for incorporated companies with revenue and business expenses.",
    bestFor: ["Incorporated companies", "Corporate tax return", "Business revenue & expenses"],
    supports: supports({
      businessExpenses: true,
      corporateFiling: true,
    }),
  },
  {
    id: "nil-corporate",
    name: "Nil Corporate Return",
    price: 175,
    currency: "CAD",
    description:
      "A nil (zero-activity) corporate return for incorporated companies with no revenue.",
    bestFor: ["Incorporated companies", "No revenue", "Nil return"],
    supports: supports({
      nilCorporateReturn: true,
    }),
  },
];

/** Look up a single product by id. */
export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
