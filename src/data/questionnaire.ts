import type { Question } from "@/lib/types";

/**
 * ---------------------------------------------------------------------------
 *  RECOMMENDATION QUESTIONNAIRE
 * ---------------------------------------------------------------------------
 *  Multi-step wizard questions. Each option can declare `requiresFeatures` so
 *  the recommendation engine knows which product capabilities the user needs.
 *
 *  Conditional steps use `condition` (only shown when met) and `optionalWhen`
 *  (required normally, optional when the condition is met). The wizard reads
 *  these to skip/relax steps dynamically — e.g. "Company revenue" only appears
 *  for incorporated companies.
 * ---------------------------------------------------------------------------
 */
export const QUESTIONS: Question[] = [
  {
    id: "filing-type",
    title: "Filing Type",
    prompt: "What are you filing for?",
    type: "single",
    required: true,
    options: [
      { value: "personal", label: "Personal return" },
      { value: "freelancer", label: "Freelancer / self-employed" },
      { value: "incorporated", label: "Incorporated company" },
    ],
  },
  {
    id: "income-sources",
    title: "Income Sources",
    prompt: "Which income sources apply to you?",
    helpText: "Select all that apply.",
    type: "multiple",
    required: true,
    // Incorporated companies answer the revenue question instead, so income is optional there.
    optionalWhen: { questionId: "filing-type", value: "incorporated" },
    options: [
      { value: "salary", label: "Salary income", requiresFeatures: ["salaryIncome"] },
      { value: "student", label: "Student income", requiresFeatures: ["studentIncome"] },
      { value: "investment", label: "Investment income", requiresFeatures: ["investmentIncome"] },
      { value: "capital-gains", label: "Capital gains", requiresFeatures: ["capitalGains"] },
      { value: "rental", label: "Rental income", requiresFeatures: ["rentalIncome"] },
      { value: "freelance", label: "Freelance income", requiresFeatures: ["freelanceIncome"] },
      { value: "gig", label: "Gig-work income", requiresFeatures: ["gigWorkIncome"] },
      { value: "business-revenue", label: "Business revenue", requiresFeatures: ["businessExpenses"] },
      { value: "foreign", label: "Foreign income", requiresFeatures: ["foreignIncome"] },
    ],
  },
  {
    id: "deductions",
    title: "Deductions / Expenses",
    prompt: "Which deductions or expenses apply to you?",
    helpText: "Select all that apply.",
    type: "multiple",
    required: false,
    options: [
      { value: "medical", label: "Medical expenses", requiresFeatures: ["medicalExpenses"] },
      { value: "donations", label: "Donations", requiresFeatures: ["donations"] },
      { value: "employment", label: "Employment expenses", requiresFeatures: ["employmentExpenses"] },
      { value: "home-office", label: "Home-office expenses", requiresFeatures: ["homeOfficeExpenses"] },
      { value: "vehicle", label: "Vehicle expenses", requiresFeatures: ["vehicleExpenses"] },
      { value: "business", label: "Business expenses", requiresFeatures: ["businessExpenses"] },
      { value: "none", label: "No special deductions", exclusive: true },
    ],
  },
  {
    id: "help-preference",
    title: "Help Preference",
    prompt: "How much help do you want?",
    type: "single",
    required: true,
    options: [
      { value: "myself", label: "I want to file myself" },
      {
        value: "expert-help",
        label: "I want expert help while filing",
        requiresFeatures: ["expertHelp"],
      },
      {
        value: "expert-files",
        label: "I want an expert to file for me",
        requiresFeatures: ["fullService"],
      },
    ],
  },
  {
    id: "company-revenue",
    title: "Company Revenue",
    prompt: "Did the company have revenue?",
    type: "single",
    required: true,
    // Only shown for incorporated companies.
    condition: { questionId: "filing-type", value: "incorporated" },
    options: [
      { value: "yes", label: "Yes, company had revenue" },
      { value: "no", label: "No, company had no revenue" },
    ],
  },
];
