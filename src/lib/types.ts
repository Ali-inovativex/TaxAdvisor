/**
 * Core domain types for the tax-software recommendation app.
 *
 * Everything that the UI renders (products, features, questions) is described
 * by these types so that data lives in `src/data/*` and not inside components.
 */

/** The set of capabilities a tax product can support. */
export type SupportFeatures = {
  salaryIncome: boolean;
  studentIncome: boolean;
  medicalExpenses: boolean;
  donations: boolean;
  employmentExpenses: boolean;
  investmentIncome: boolean;
  capitalGains: boolean;
  foreignIncome: boolean;
  rentalIncome: boolean;
  freelanceIncome: boolean;
  gigWorkIncome: boolean;
  businessExpenses: boolean;
  homeOfficeExpenses: boolean;
  vehicleExpenses: boolean;
  expertHelp: boolean;
  fullService: boolean;
  corporateFiling: boolean;
  nilCorporateReturn: boolean;
};

/** A single feature key, e.g. "salaryIncome". */
export type SupportFeatureKey = keyof SupportFeatures;

export type Product = {
  id: string;
  name: string;
  price: number;
  currency: "CAD";
  description: string;
  bestFor: string[];
  supports: SupportFeatures;
};

/**
 * Display metadata for a single support feature. Used to render labels,
 * group features into sections, and explain features to the user. Keeping
 * this separate from `Product` means the UI never hardcodes feature names.
 */
export type FeatureMeta = {
  key: SupportFeatureKey;
  label: string;
  description: string;
  category: FeatureCategory;
};

export type FeatureCategory =
  | "Income"
  | "Deductions & Credits"
  | "Self-Employed"
  | "Support & Service"
  | "Corporate";

/* -------------------------------------------------------------------------- */
/*                              Questionnaire                                  */
/* -------------------------------------------------------------------------- */

/**
 * A question in the recommendation wizard. Each question collects one piece of
 * information used by the recommendation engine.
 *
 * - `single`   : pick exactly one option
 * - `multiple` : pick zero or more options
 * - `boolean`  : yes / no
 */
export type QuestionType = "single" | "multiple" | "boolean";

export type QuestionOption = {
  value: string;
  label: string;
  description?: string;
  /**
   * Support features implied by selecting this option. The recommendation
   * engine uses these to score products against the user's needs.
   */
  requiresFeatures?: SupportFeatureKey[];
  /**
   * For multi-select questions: selecting an exclusive option (e.g. "None")
   * clears all other selections, and selecting any other option clears it.
   * Prevents contradictions like "No special deductions" + "Medical expenses".
   */
  exclusive?: boolean;
};

/**
 * A simple reference to another question's answer, used for conditional logic.
 * The condition is met when the referenced question's answer includes `value`.
 */
export type AnswerCondition = {
  questionId: string;
  value: string;
};

export type Question = {
  id: string;
  /** Short label used by the progress indicator / step header. */
  title: string;
  /** The full question prompt shown to the user. */
  prompt: string;
  helpText?: string;
  type: QuestionType;
  /** Whether an answer is required before the user can continue. */
  required: boolean;
  options: QuestionOption[];
  /** Only show this question when the condition is met (e.g. conditional steps). */
  condition?: AnswerCondition;
  /** Treat this question as optional when the condition is met. */
  optionalWhen?: AnswerCondition;
};

/** A user's answers keyed by question id. Each answer is a list of option values. */
export type Answers = Record<string, string[]>;

/* -------------------------------------------------------------------------- */
/*                              Recommendation                                 */
/* -------------------------------------------------------------------------- */

export type RecommendationConfidence = "low" | "medium" | "high";

/** An optional product the user could upgrade to, with a reason. */
export type OptionalUpgrade = {
  productId: string;
  productName: string;
  reason: string;
};

export type RecommendationResult = {
  recommendedProductId: string;
  recommendedProductName: string;
  price: number;
  confidence: RecommendationConfidence;
  /** Human-readable bullet points explaining the recommendation. */
  reasons: string[];
  /** The feature keys (e.g. "freelanceIncome") that drove the match. */
  matchedInputs: string[];
  /** An optional better-fit / value-add product, if applicable. */
  optionalUpgrade?: OptionalUpgrade;
  /** Warnings about gaps or mismatches the user should be aware of. */
  warnings?: string[];
  /** Legal/advice disclaimer shown with every recommendation. */
  disclaimer: string;
};
