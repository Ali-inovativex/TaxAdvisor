import { getProductById } from "@/data/products";
import { QUESTIONS } from "@/data/questionnaire";
import { featureLabel } from "@/data/features";
import type {
  Answers,
  OptionalUpgrade,
  Product,
  Question,
  RecommendationConfidence,
  RecommendationResult,
  SupportFeatureKey,
} from "@/lib/types";

/**
 * Recommendation engine — pure business logic, no UI dependencies.
 *
 * Rules are evaluated in strict priority order; a higher-priority rule
 * overrides every lower-priority one:
 *
 *   1. Incorporated company   -> Business Corporate / Nil Corporate Return
 *   2. Expert Full Service    -> "I want an expert to file for me"
 *   3. Expert Assist          -> "I want expert help while filing"
 *   4. Self-Employed          -> freelance/gig/business income or business/home-office/vehicle expenses
 *   5. Premier                -> investment / capital gains / rental / foreign income
 *   6. Deluxe                 -> medical / donations / employment expenses
 *   7. Free                   -> simple personal return
 *
 * The result is the structured `RecommendationResult` (reasons, matchedInputs,
 * confidence, optionalUpgrade, warnings, disclaimer).
 */

export const DISCLAIMER =
  "This recommendation provides general product guidance only and is not tax, legal, or financial advice.";

/* -------------------------------------------------------------------------- */
/*                          Questionnaire helpers                              */
/* -------------------------------------------------------------------------- */

export function isQuestionVisible(question: Question, answers: Answers): boolean {
  if (!question.condition) return true;
  const target = answers[question.condition.questionId] ?? [];
  return target.includes(question.condition.value);
}

export function isQuestionRequired(question: Question, answers: Answers): boolean {
  if (!question.required) return false;
  if (question.optionalWhen) {
    const target = answers[question.optionalWhen.questionId] ?? [];
    if (target.includes(question.optionalWhen.value)) return false;
  }
  return true;
}

export function visibleQuestions(answers: Answers): Question[] {
  return QUESTIONS.filter((q) => isQuestionVisible(q, answers));
}

function first(answers: Answers, questionId: string): string | undefined {
  return answers[questionId]?.[0];
}

function many(answers: Answers, questionId: string): string[] {
  return answers[questionId] ?? [];
}

/* -------------------------------------------------------------------------- */
/*                          Feature derivation                                 */
/* -------------------------------------------------------------------------- */

/** Collect every `requiresFeatures` entry from the user's selected options. */
export function deriveNeededFeatures(answers: Answers): SupportFeatureKey[] {
  const needed = new Set<SupportFeatureKey>();

  for (const question of visibleQuestions(answers)) {
    for (const value of many(answers, question.id)) {
      const option = question.options.find((opt) => opt.value === value);
      option?.requiresFeatures?.forEach((feature) => needed.add(feature));
    }
  }

  return Array.from(needed);
}

/* -------------------------------------------------------------------------- */
/*                          Rule definitions                                   */
/* -------------------------------------------------------------------------- */

const SELF_EMPLOYED_FEATURES: SupportFeatureKey[] = [
  "freelanceIncome",
  "gigWorkIncome",
  "businessExpenses",
  "homeOfficeExpenses",
  "vehicleExpenses",
];
const PREMIER_FEATURES: SupportFeatureKey[] = [
  "investmentIncome",
  "capitalGains",
  "rentalIncome",
  "foreignIncome",
];
const DELUXE_FEATURES: SupportFeatureKey[] = ["medicalExpenses", "donations", "employmentExpenses"];
const FREE_FEATURES: SupportFeatureKey[] = ["salaryIncome", "studentIncome"];

/** Short capability sentence shown as the closing reason for each product. */
const CAPABILITY_SENTENCE: Record<string, string> = {
  "business-corporate":
    "Business Corporate files a full corporate (T2) return for incorporated companies with revenue.",
  "nil-corporate":
    "Nil Corporate Return files a nil (zero-activity) return for incorporated companies with no revenue.",
  "expert-full-service":
    "Expert Full Service has a tax expert prepare and file your return for you across all personal tax situations.",
  "expert-assist":
    "Expert Assist gives you expert chat, video, and a review before filing across all personal tax situations.",
  "self-employed":
    "Self-Employed supports freelance and gig income plus business-related expenses.",
  premier:
    "Premier supports investment income, capital gains, rental income, and foreign income.",
  deluxe: "Deluxe supports common deductions like medical expenses, donations, and employment expenses.",
  free: "Free covers simple personal returns with salary and student income.",
};

/* -------------------------------------------------------------------------- */
/*                          Small helpers                                      */
/* -------------------------------------------------------------------------- */

function product(id: string): Product {
  const found = getProductById(id);
  if (!found) throw new Error(`Product "${id}" not found in catalog.`);
  return found;
}

/** "You selected freelance income." */
function selectedPhrase(feature: SupportFeatureKey): string {
  return `You selected ${featureLabel(feature).toLowerCase()}.`;
}

function missingFeatures(p: Product, needed: SupportFeatureKey[]): SupportFeatureKey[] {
  return needed.filter((f) => !p.supports[f]);
}

function upgrade(id: string, reason: string): OptionalUpgrade {
  const p = product(id);
  return { productId: p.id, productName: p.name, reason };
}

/* -------------------------------------------------------------------------- */
/*                          Public API                                         */
/* -------------------------------------------------------------------------- */

export function recommend(answers: Answers): RecommendationResult {
  const filingType = first(answers, "filing-type") ?? "personal";
  const income = many(answers, "income-sources");
  const deductions = many(answers, "deductions").filter((d) => d !== "none");
  const help = first(answers, "help-preference") ?? "myself";
  const companyRevenue = first(answers, "company-revenue");

  const needed = deriveNeededFeatures(answers);

  /* ----------------------- Rule 1: Incorporated company -------------------- */
  if (filingType === "incorporated") {
    const warnings: string[] = [];
    if (income.length > 0 || deductions.length > 0) {
      warnings.push(
        "Corporate products file the company's return only. Any personal income or deductions you selected require a separate personal product.",
      );
    }
    if (help !== "myself") {
      warnings.push(
        "Expert Assist and Expert Full Service cover personal returns; corporate filing is handled by the recommended corporate product.",
      );
    }

    if (companyRevenue === "no") {
      const p = product("nil-corporate");
      return build(
        p,
        "high",
        [
          "You're filing for an incorporated company.",
          "The company had no revenue.",
          CAPABILITY_SENTENCE["nil-corporate"],
        ],
        ["nilCorporateReturn"],
        upgrade("business-corporate", "If the company actually had any revenue, you'll need Business Corporate instead."),
        warnings,
      );
    }

    const p = product("business-corporate");
    return build(
      p,
      "high",
      [
        "You're filing for an incorporated company with revenue.",
        CAPABILITY_SENTENCE["business-corporate"],
      ],
      ["corporateFiling"],
      undefined,
      warnings,
    );
  }

  /* ----------------------- Rule 2: Expert Full Service --------------------- */
  if (help === "expert-files") {
    const p = product("expert-full-service");
    return build(
      p,
      "high",
      ["You asked for an expert to file your return for you.", CAPABILITY_SENTENCE["expert-full-service"]],
      ["fullService"],
      undefined,
      [],
    );
  }

  /* ----------------------- Rule 3: Expert Assist -------------------------- */
  if (help === "expert-help") {
    const p = product("expert-assist");
    return build(
      p,
      "high",
      ["You asked for expert help while filing yourself.", CAPABILITY_SENTENCE["expert-assist"]],
      ["expertHelp"],
      upgrade("expert-full-service", "Prefer to hand it off entirely? Expert Full Service has an expert prepare and file for you."),
      [],
    );
  }

  /* ----------------------- Rule 4: Self-Employed -------------------------- */
  const selfEmployedMatches = needed.filter((f) => SELF_EMPLOYED_FEATURES.includes(f));
  if (filingType === "freelancer" || selfEmployedMatches.length > 0) {
    const p = product("self-employed");
    const reasons = selfEmployedMatches.map(selectedPhrase);
    if (filingType === "freelancer") {
      reasons.unshift("You're filing as a freelancer / self-employed.");
    }
    reasons.push(CAPABILITY_SENTENCE["self-employed"]);

    return finishDiy(p, reasons, selfEmployedMatches, needed);
  }

  /* ----------------------- Rule 5: Premier ------------------------------- */
  const premierMatches = needed.filter((f) => PREMIER_FEATURES.includes(f));
  if (premierMatches.length > 0) {
    const p = product("premier");
    const reasons = [...premierMatches.map(selectedPhrase), CAPABILITY_SENTENCE["premier"]];
    return finishDiy(p, reasons, premierMatches, needed);
  }

  /* ----------------------- Rule 6: Deluxe -------------------------------- */
  const deluxeMatches = needed.filter((f) => DELUXE_FEATURES.includes(f));
  if (deluxeMatches.length > 0) {
    const p = product("deluxe");
    const reasons = [...deluxeMatches.map(selectedPhrase), CAPABILITY_SENTENCE["deluxe"]];
    return finishDiy(p, reasons, deluxeMatches, needed);
  }

  /* ----------------------- Rule 7: Free ---------------------------------- */
  const p = product("free");
  const freeMatches = needed.filter((f) => FREE_FEATURES.includes(f));
  const reasons =
    freeMatches.length > 0
      ? [...freeMatches.map(selectedPhrase), CAPABILITY_SENTENCE["free"]]
      : ["Your situation looks simple with no special deductions or extra income.", CAPABILITY_SENTENCE["free"]];
  const confidence: RecommendationConfidence = freeMatches.length > 0 ? "high" : "low";

  return build(
    p,
    confidence,
    reasons,
    freeMatches,
    upgrade("deluxe", "Have medical expenses, donations or employment expenses? Deluxe lets you claim more deductions."),
    [],
  );
}

/**
 * Finish a DIY (rules 4-6) recommendation: detect coverage gaps, set confidence,
 * and attach the appropriate optional upgrade.
 */
function finishDiy(
  p: Product,
  reasons: string[],
  matched: SupportFeatureKey[],
  needed: SupportFeatureKey[],
): RecommendationResult {
  const missing = missingFeatures(p, needed).filter((f) => f !== "expertHelp" && f !== "fullService");
  const warnings: string[] = [];
  let confidence: RecommendationConfidence = "high";
  let upgradeSuggestion: OptionalUpgrade;

  if (missing.length > 0) {
    confidence = "medium";
    warnings.push(
      `${p.name} does not support: ${missing.map(featureLabel).join(", ")}. Consider Expert Assist, which covers all personal tax situations.`,
    );
    upgradeSuggestion = upgrade(
      "expert-assist",
      "Expert Assist covers every personal tax situation and adds expert help before you file.",
    );
  } else {
    upgradeSuggestion = upgrade(
      "expert-assist",
      "Want a tax expert to review your return before you file? Expert Assist adds expert help.",
    );
  }

  return build(p, confidence, reasons, matched, upgradeSuggestion, warnings);
}

/** Assemble the final structured result. */
function build(
  p: Product,
  confidence: RecommendationConfidence,
  reasons: string[],
  matchedInputs: SupportFeatureKey[],
  optionalUpgrade: OptionalUpgrade | undefined,
  warnings: string[],
): RecommendationResult {
  return {
    recommendedProductId: p.id,
    recommendedProductName: p.name,
    price: p.price,
    confidence,
    reasons,
    matchedInputs: matchedInputs.map((f) => f as string),
    ...(optionalUpgrade ? { optionalUpgrade } : {}),
    ...(warnings.length > 0 ? { warnings } : {}),
    disclaimer: DISCLAIMER,
  };
}

/** Validate that all currently-required questions have been answered. */
export function validateAnswers(answers: Answers): string[] {
  const errors: string[] = [];

  for (const question of visibleQuestions(answers)) {
    if (!isQuestionRequired(question, answers)) continue;
    if (many(answers, question.id).length === 0) {
      errors.push(`"${question.title}" requires an answer.`);
    }
  }

  return errors;
}
