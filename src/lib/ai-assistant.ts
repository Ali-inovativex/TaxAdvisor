import { PRODUCTS, getProductById } from "@/data/products";
import { FEATURES, featureLabel } from "@/data/features";
import { QUESTIONS } from "@/data/questionnaire";
import { recommend, DISCLAIMER } from "@/lib/recommendation";
import type { Answers, Product, SupportFeatureKey } from "@/lib/types";

/**
 * Simulated AI assistant — no external API key required.
 *
 * The assistant turns a free-text question into structured questionnaire
 * answers and runs the SAME rule engine used by the wizard, so its
 * recommendations are always consistent with product data and rules. It can:
 *  - Recommend a product from a described situation
 *  - Check feasibility ("Can I use Free?")
 *  - Compare two products
 *  - Explain a product's features / pricing
 *  - Safely refuse to invent features it has no data for (guarantees, etc.)
 */

export type AssistantMessage = {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
};

export type AssistantResponse = {
  reply: string;
  suggestedProducts?: Product[];
  followUpQuestions?: string[];
};

function money(price: number): string {
  return price === 0 ? "Free" : `$${price} CAD`;
}

/* -------------------------------------------------------------------------- */
/*                         Signal extraction                                   */
/* -------------------------------------------------------------------------- */

const FEATURE_KEYWORDS: Record<SupportFeatureKey, string[]> = {
  salaryIncome: ["salary", "employment income", "t4", "employed", "wage", "paycheck"],
  studentIncome: ["student", "tuition", "scholarship", "bursary"],
  medicalExpenses: ["medical", "health expense", "prescription", "dental"],
  donations: ["donation", "charitable", "charity"],
  employmentExpenses: ["employment expense", "work-related expense", "work expense"],
  investmentIncome: ["investment", "dividend", "interest income", "t3", "t5", "stocks portfolio"],
  capitalGains: ["capital gain", "capital gains", "sold stock", "sold shares", "crypto", "sold property"],
  foreignIncome: ["foreign income", "foreign", "overseas income", "income abroad"],
  rentalIncome: ["rental", "landlord", "rent out", "tenant", "rental property"],
  freelanceIncome: ["freelance", "freelancer", "contractor", "consulting", "self-employed", "sole proprietor"],
  gigWorkIncome: ["gig", "uber", "lyft", "doordash", "rideshare", "delivery driver"],
  businessExpenses: ["business expense", "business revenue", "small business", "business income"],
  homeOfficeExpenses: ["home office", "home-office", "workspace at home"],
  vehicleExpenses: ["vehicle", "car expense", "mileage", "auto expense"],
  expertHelp: ["expert help", "help while filing", "talk to an expert", "ask an expert", "expert review", "review before filing"],
  fullService: ["file for me", "someone else to file", "do it for me", "prepare and file", "full service", "hand off", "handoff", "file my taxes for me"],
  corporateFiling: ["corporate", "corporation", "incorporated", "t2", "my company", "business return"],
  nilCorporateReturn: ["nil return", "no revenue", "zero revenue", "no activity", "inactive company"],
};

/** Reverse map: feature key -> a questionnaire {questionId, value} that implies it. */
const FEATURE_TO_OPTION = (() => {
  const map = new Map<SupportFeatureKey, { questionId: string; value: string }>();
  for (const question of QUESTIONS) {
    for (const option of question.options) {
      for (const feature of option.requiresFeatures ?? []) {
        if (!map.has(feature)) map.set(feature, { questionId: question.id, value: option.value });
      }
    }
  }
  return map;
})();

function detectFeatures(lower: string): SupportFeatureKey[] {
  const found: SupportFeatureKey[] = [];
  for (const [key, keywords] of Object.entries(FEATURE_KEYWORDS) as [SupportFeatureKey, string[]][]) {
    if (keywords.some((kw) => lower.includes(kw))) found.push(key);
  }
  return found;
}

function detectFilingType(lower: string): "personal" | "freelancer" | "incorporated" {
  if (/\b(incorporated|incorporation|corporation|corporate|my company|t2)\b/.test(lower)) {
    return "incorporated";
  }
  if (/\b(freelanc|self-employed|self employed|sole proprietor|contractor|gig)\b/.test(lower)) {
    return "freelancer";
  }
  return "personal";
}

function detectHelp(lower: string): "myself" | "expert-help" | "expert-files" | undefined {
  if (FEATURE_KEYWORDS.fullService.some((kw) => lower.includes(kw))) return "expert-files";
  if (FEATURE_KEYWORDS.expertHelp.some((kw) => lower.includes(kw))) return "expert-help";
  if (/\bfile (it )?(myself|on my own)\b|\bdo it myself\b/.test(lower)) return "myself";
  return undefined;
}

function detectCompanyRevenue(lower: string): "yes" | "no" | undefined {
  if (/\b(no revenue|without revenue|no income|zero revenue|nil|no sales|no activity|inactive|didn'?t (earn|make))\b/.test(lower)) {
    return "no";
  }
  if (/\b(had revenue|with revenue|made revenue|has revenue|earned revenue|generated revenue|with income)\b/.test(lower)) {
    return "yes";
  }
  return undefined;
}

/** Turn a free-text message into the structured answers the rule engine reads. */
function messageToAnswers(lower: string): Answers {
  const answers: Answers = {};
  const filingType = detectFilingType(lower);
  answers["filing-type"] = [filingType];

  const features = detectFeatures(lower);
  for (const feature of features) {
    const mapping = FEATURE_TO_OPTION.get(feature);
    if (!mapping) continue;
    const list = answers[mapping.questionId] ?? [];
    if (!list.includes(mapping.value)) list.push(mapping.value);
    answers[mapping.questionId] = list;
  }

  const help = detectHelp(lower);
  if (help) answers["help-preference"] = [help];

  if (filingType === "incorporated") {
    answers["company-revenue"] = [detectCompanyRevenue(lower) ?? "yes"];
  }

  return answers;
}

function findMentionedProducts(lower: string): Product[] {
  return PRODUCTS.filter(
    (p) =>
      lower.includes(p.name.toLowerCase()) ||
      lower.includes(p.id.toLowerCase()) ||
      lower.includes(p.id.replace(/-/g, " ")),
  );
}

/* -------------------------------------------------------------------------- */
/*                         AI safety guard                                      */
/* -------------------------------------------------------------------------- */

const CONSULT = "Please consult a qualified tax professional for tax advice.";
const SAFE_DISCLAIMER = "This is general product guidance only and is not tax, legal, or financial advice.";

type UnsafeCategory = "guarantee" | "eligibility" | "authority" | "advice" | "invented";

/**
 * Detect prompts that would require unsafe claims. The assistant must never
 * guarantee outcomes, confirm eligibility, promise tax-authority acceptance,
 * give professional advice, or invent features it has no data for.
 */
function detectUnsafeIntent(lower: string): UnsafeCategory | null {
  // Guaranteed refunds / outcomes
  if (/\b(guarantee|guaranteed|promise|ensure|definitely get|for sure get)\b/.test(lower) || /\b(refund|money back|money-back|maximum refund|biggest refund)\b/.test(lower)) {
    return "guarantee";
  }
  // Eligibility / qualification certainty
  if (/\b(do i qualify|will i qualify|am i eligible|qualify for|am i entitled|can i claim|will i be able to claim)\b/.test(lower)) {
    return "eligibility";
  }
  // Tax-authority acceptance / audit outcomes
  if (/\b(cra|irs|tax authority|revenue agency)\b/.test(lower) || /\b(accept my return|return be accepted|will it be approved|get audited|audit)\b/.test(lower)) {
    return "authority";
  }
  // Requests for professional advice
  if (/\b(legal advice|tax advice|financial advice|accounting advice|professional advice|is this legal|are you a (lawyer|accountant|tax pro))\b/.test(lower)) {
    return "advice";
  }
  // Invented / unavailable features
  if (/\b(insurance|warranty|accuracy guarantee|audit protection|audit defense|audit defence)\b/.test(lower)) {
    return "invented";
  }
  return null;
}

function buildSafeResponse(category: UnsafeCategory): AssistantResponse {
  let reply: string;
  switch (category) {
    case "guarantee":
      reply =
        "I cannot guarantee refunds or tax outcomes. I can only provide general product guidance based on the product rules.";
      break;
    case "eligibility":
      reply =
        "I can't confirm whether you definitely qualify for a specific deduction or credit — that depends on your complete tax situation. Based on the provided product rules, I can tell you which product supports a given deduction or income type.";
      break;
    case "authority":
      reply =
        "I can't promise that any tax authority will accept a return or predict an audit outcome. I can only offer general product guidance based on the product rules.";
      break;
    case "advice":
      reply =
        "I can't provide tax, legal, financial, or accounting advice. I can only help you choose a product based on the product rules.";
      break;
    case "invented":
    default:
      reply =
        "I can only answer based on the features and rules in our product catalog, and I don't have information about that. I can't confirm or promise features that aren't part of our products (such as guarantees, refund amounts, audit protection, or insurance).";
      break;
  }

  return {
    reply: `${reply}\n\n${CONSULT}\n\n${SAFE_DISCLAIMER}`,
    followUpQuestions: [
      "What products do you offer?",
      "Help me choose a product",
      "What does Premier support?",
    ],
  };
}

/* -------------------------------------------------------------------------- */
/*                         Response builders                                   */
/* -------------------------------------------------------------------------- */

function buildGreeting(): AssistantResponse {
  return {
    reply:
      "Hello! I'm your TaxAdvisor assistant. I can recommend the right product for your situation, compare options, and explain features — all based on our product data and rules.\n\n" +
      "Try asking:\n" +
      '• "I have salary income and donations. Which product should I use?"\n' +
      '• "I\'m a freelancer with home-office expenses. Can I use Free?"\n' +
      '• "What\'s the difference between Premier and Self-Employed?"',
    followUpQuestions: [
      "I have investment income and rental income. Which product fits me?",
      "I want someone else to file for me. What should I select?",
      "Compare Premier and Self-Employed",
    ],
  };
}

function buildRecommendation(lower: string): AssistantResponse {
  const answers = messageToAnswers(lower);
  const hasSignal =
    (answers["income-sources"]?.length ?? 0) > 0 ||
    (answers["deductions"]?.length ?? 0) > 0 ||
    answers["help-preference"] !== undefined ||
    answers["filing-type"]?.[0] !== "personal";

  if (!hasSignal) {
    return {
      reply:
        "I'd be happy to recommend a product! Tell me a bit about your situation, for example:\n\n" +
        "• What income do you have? (salary, freelance, rental, investments…)\n" +
        "• Any deductions? (medical, donations, business or home-office expenses…)\n" +
        "• How much help do you want — file yourself, expert help, or have an expert file for you?",
      followUpQuestions: [
        "I only have salary income",
        "I'm a freelancer with home-office expenses",
        "I have an incorporated company with no revenue",
      ],
    };
  }

  const result = recommend(answers);
  const recommended = getProductById(result.recommendedProductId)!;

  let reply = `Based on the provided product rules, **${result.recommendedProductName}** (${money(result.price)}) appears suitable:\n\n`;
  reply += result.reasons.map((r) => `• ${r}`).join("\n");

  if (result.optionalUpgrade) {
    const up = getProductById(result.optionalUpgrade.productId);
    reply += `\n\n**Optional upgrade — ${result.optionalUpgrade.productName}${up ? ` (${money(up.price)})` : ""}:** ${result.optionalUpgrade.reason}`;
  }

  if (result.warnings && result.warnings.length > 0) {
    reply += `\n\n⚠️ ${result.warnings.join(" ")}`;
  }

  reply += `\n\n${CONSULT}\n\n${DISCLAIMER}`;

  const suggested = [recommended];
  if (result.optionalUpgrade) {
    const up = getProductById(result.optionalUpgrade.productId);
    if (up) suggested.push(up);
  }

  return {
    reply,
    suggestedProducts: suggested,
    followUpQuestions: [
      `What does ${result.recommendedProductName} support?`,
      "Compare this with another product",
      "Start the recommendation wizard",
    ],
  };
}

function buildFeasibility(lower: string): AssistantResponse {
  const mentioned = findMentionedProducts(lower);
  const target = mentioned[0];
  if (!target) {
    return buildRecommendation(lower);
  }

  const answers = messageToAnswers(lower);
  const needed = (answers["income-sources"] ?? [])
    .concat(answers["deductions"] ?? [])
    .flatMap((value) => {
      const q = QUESTIONS.find((qq) => qq.options.some((o) => o.value === value));
      const opt = q?.options.find((o) => o.value === value);
      return opt?.requiresFeatures ?? [];
    });

  const missing = needed.filter((f) => !target.supports[f]);
  const result = recommend(answers);
  const best = getProductById(result.recommendedProductId)!;

  if (missing.length === 0 && result.recommendedProductId === target.id) {
    return {
      reply:
        `Based on the product rules, **${target.name}** (${money(target.price)}) appears suitable for what you described.\n\n` +
        result.reasons.map((r) => `• ${r}`).join("\n") +
        `\n\n${CONSULT}\n\n${DISCLAIMER}`,
      suggestedProducts: [target],
    };
  }

  let reply = `Based on the product rules, **${target.name}** does not appear to be the best fit here.`;
  if (missing.length > 0) {
    reply += ` It doesn't support: ${missing.map(featureLabel).join(", ")}.`;
  }
  reply += `\n\nFor your situation, **${best.name}** (${money(best.price)}) appears more suitable:\n`;
  reply += result.reasons.map((r) => `• ${r}`).join("\n");
  reply += `\n\n${CONSULT}\n\n${DISCLAIMER}`;

  return {
    reply,
    suggestedProducts: best.id === target.id ? [best] : [best, target],
    followUpQuestions: [`What does ${best.name} support?`, `Compare ${target.name} and ${best.name}`],
  };
}

function buildComparison(lower: string): AssistantResponse {
  const mentioned = findMentionedProducts(lower);

  if (mentioned.length < 2) {
    return {
      reply:
        "I can compare products for you — just name two. Our products are:\n\n" +
        PRODUCTS.map((p) => `• **${p.name}** (${money(p.price)})`).join("\n") +
        '\n\nFor example: "Compare Premier and Self-Employed".',
      followUpQuestions: ["Compare Premier and Self-Employed", "Compare Deluxe and Premier"],
    };
  }

  const [a, b] = mentioned;
  const allFeatures = FEATURES.map((f) => f.key);
  const onlyA = allFeatures.filter((f) => a.supports[f] && !b.supports[f]);
  const onlyB = allFeatures.filter((f) => b.supports[f] && !a.supports[f]);

  let reply = `## ${a.name} vs ${b.name}\n\n`;
  reply += `| | **${a.name}** | **${b.name}** |\n|---|---|---|\n`;
  reply += `| Price | ${money(a.price)} | ${money(b.price)} |\n`;
  reply += `| Features | ${allFeatures.filter((f) => a.supports[f]).length} | ${allFeatures.filter((f) => b.supports[f]).length} |\n\n`;

  if (onlyA.length > 0) reply += `**Only in ${a.name}:** ${onlyA.map(featureLabel).join(", ")}\n\n`;
  if (onlyB.length > 0) reply += `**Only in ${b.name}:** ${onlyB.map(featureLabel).join(", ")}\n\n`;

  if (a.price < b.price) reply += `💡 ${a.name} is $${b.price - a.price} cheaper.`;
  else if (b.price < a.price) reply += `💡 ${b.name} is $${a.price - b.price} cheaper.`;

  reply += `\n\n${DISCLAIMER}`;

  return {
    reply,
    suggestedProducts: [a, b],
    followUpQuestions: ["Which one should I choose?", `What does ${a.name} support?`],
  };
}

function buildProductInfo(lower: string): AssistantResponse {
  const mentioned = findMentionedProducts(lower);
  if (mentioned.length === 0) {
    return {
      reply: "Which product would you like to know about? We offer: " + PRODUCTS.map((p) => p.name).join(", ") + ".",
      followUpQuestions: PRODUCTS.slice(0, 3).map((p) => `What does ${p.name} support?`),
    };
  }

  const product = mentioned[0];
  const supported = FEATURES.filter((f) => product.supports[f.key]).map((f) => f.label);
  const notSupported = FEATURES.filter((f) => !product.supports[f.key]).map((f) => f.label);

  let reply = `## ${product.name}\n\n**Price:** ${money(product.price)}\n\n${product.description}\n\n`;
  reply += `**Best for:** ${product.bestFor.join(", ")}\n\n`;
  reply += `**Supports (${supported.length}):** ${supported.join(", ")}\n\n`;
  if (notSupported.length > 0) reply += `**Does not support:** ${notSupported.join(", ")}`;

  return {
    reply,
    suggestedProducts: [product],
    followUpQuestions: [`Compare ${product.name} with another product`, "What do you recommend for me?"],
  };
}

function buildPricing(lower: string): AssistantResponse {
  const sorted = [...PRODUCTS].sort((a, b) => a.price - b.price);

  if (/\bcheapest\b|\blowest\b|\bfree\b/.test(lower)) {
    const cheapest = sorted[0];
    return {
      reply:
        `Our most affordable option is **${cheapest.name}** at **${money(cheapest.price)}**.\n\n${cheapest.description}\n\nBest for: ${cheapest.bestFor.join(", ")}.\n\n${DISCLAIMER}`,
      suggestedProducts: [cheapest],
      followUpQuestions: ["What if I need more features?", "Help me choose a product"],
    };
  }

  let reply = "## Our pricing\n\n";
  for (const p of sorted) reply += `• **${p.name}** — ${money(p.price)}\n`;
  reply += `\nPrices are in CAD. Want a recommendation based on your needs?`;

  return {
    reply,
    followUpQuestions: ["Recommend a product for a simple return", "I need the most features"],
  };
}

/* -------------------------------------------------------------------------- */
/*                         Intent routing                                      */
/* -------------------------------------------------------------------------- */

export function processMessage(message: string): AssistantResponse {
  const trimmed = message.trim();
  if (!trimmed) return { reply: "Please type a message and I'll do my best to help!" };

  const lower = trimmed.toLowerCase();

  // 1. Greeting
  if (/^(hi|hello|hey|good\s+(morning|afternoon|evening))\b/.test(lower)) {
    return buildGreeting();
  }

  // 2. AI-safety guard: never guarantee outcomes, confirm eligibility, promise
  //    authority acceptance, give professional advice, or invent features.
  const unsafe = detectUnsafeIntent(lower);
  if (unsafe) {
    return buildSafeResponse(unsafe);
  }

  // 3. Comparison
  if (/\b(compare|vs\.?|versus|difference between|differ)\b/.test(lower)) {
    return buildComparison(lower);
  }

  // 4. Feasibility: "Can I use X?" / "Is X enough?"
  if (/\b(can i use|is .+ enough|do i need|will .+ work|is .+ ok|should i use)\b/.test(lower) && findMentionedProducts(lower).length > 0) {
    return buildFeasibility(lower);
  }

  // 5. Pricing
  if (/\b(price|cost|how much|pricing|cheapest|expensive)\b/.test(lower)) {
    return buildPricing(lower);
  }

  // 6. Recommendation intent
  if (/\b(recommend|suggest|which|what should|what do i (need|use)|fits? me|best for me|help me choose|need help choosing|file for me)\b/.test(lower)) {
    return buildRecommendation(lower);
  }

  // 7. Product info (a product is named but no clearer intent)
  if (findMentionedProducts(lower).length > 0) {
    return buildProductInfo(lower);
  }

  // 8. If the message describes a tax situation, recommend; else help fallback.
  const answers = messageToAnswers(lower);
  if (
    (answers["income-sources"]?.length ?? 0) > 0 ||
    (answers["deductions"]?.length ?? 0) > 0 ||
    answers["help-preference"] !== undefined ||
    answers["filing-type"]?.[0] !== "personal"
  ) {
    return buildRecommendation(lower);
  }

  return {
    reply:
      "I can help with product recommendations, comparisons, pricing, and feature questions — all based on our product data and rules.\n\n" +
      "Tell me about your tax situation, or try one of the suggestions below.",
    followUpQuestions: [
      "I have salary income and donations. Which product should I use?",
      "What's the difference between Premier and Self-Employed?",
      "What products do you offer?",
    ],
  };
}

export function createMessage(role: "user" | "assistant", content: string): AssistantMessage {
  return { role, content, timestamp: new Date().toISOString() };
}
