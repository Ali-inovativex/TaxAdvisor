import { describe, it, expect } from "vitest";
import { recommend, validateAnswers } from "@/lib/recommendation";
import type { Answers } from "@/lib/types";

/**
 * Unit tests for the priority-ordered recommendation engine.
 * Each scenario maps questionnaire answers to the expected product id.
 */
describe("recommend()", () => {
  const base = (overrides: Answers): Answers => ({
    "filing-type": ["personal"],
    "help-preference": ["myself"],
    ...overrides,
  });

  it("recommends Free for a simple salary-only return", () => {
    const result = recommend(
      base({ "income-sources": ["salary"], deductions: ["none"] }),
    );
    expect(result.recommendedProductId).toBe("free");
  });

  it("recommends Deluxe for salary + donations", () => {
    const result = recommend(
      base({ "income-sources": ["salary"], deductions: ["donations"] }),
    );
    expect(result.recommendedProductId).toBe("deluxe");
  });

  it("recommends Premier for investment income", () => {
    const result = recommend(base({ "income-sources": ["investment"] }));
    expect(result.recommendedProductId).toBe("premier");
  });

  it("recommends Premier for rental income", () => {
    const result = recommend(base({ "income-sources": ["rental"] }));
    expect(result.recommendedProductId).toBe("premier");
  });

  it("recommends Self-Employed for freelance income", () => {
    const result = recommend(base({ "income-sources": ["freelance"] }));
    expect(result.recommendedProductId).toBe("self-employed");
  });

  it("recommends Self-Employed for home-office expenses", () => {
    const result = recommend(
      base({ "income-sources": ["salary"], deductions: ["home-office"] }),
    );
    expect(result.recommendedProductId).toBe("self-employed");
  });

  it("recommends Expert Assist when the user wants expert help", () => {
    const result = recommend(
      base({ "income-sources": ["salary"], "help-preference": ["expert-help"] }),
    );
    expect(result.recommendedProductId).toBe("expert-assist");
  });

  it("recommends Expert Full Service when the user wants an expert to file", () => {
    const result = recommend(
      base({ "income-sources": ["salary"], "help-preference": ["expert-files"] }),
    );
    expect(result.recommendedProductId).toBe("expert-full-service");
  });

  it("recommends Business Corporate for an incorporated company with revenue", () => {
    const result = recommend({
      "filing-type": ["incorporated"],
      "help-preference": ["myself"],
      "company-revenue": ["yes"],
    });
    expect(result.recommendedProductId).toBe("business-corporate");
  });

  it("recommends Nil Corporate Return for an incorporated company with no revenue", () => {
    const result = recommend({
      "filing-type": ["incorporated"],
      "help-preference": ["myself"],
      "company-revenue": ["no"],
    });
    expect(result.recommendedProductId).toBe("nil-corporate");
  });

  it("incorporated filing overrides personal income selections", () => {
    const result = recommend({
      "filing-type": ["incorporated"],
      "income-sources": ["salary", "investment"],
      "help-preference": ["expert-files"],
      "company-revenue": ["yes"],
    });
    expect(result.recommendedProductId).toBe("business-corporate");
  });

  it("always includes a disclaimer", () => {
    const result = recommend(base({ "income-sources": ["salary"] }));
    expect(result.disclaimer.length).toBeGreaterThan(0);
  });
});

describe("validateAnswers()", () => {
  it("flags missing required answers", () => {
    const errors = validateAnswers({});
    expect(errors.length).toBeGreaterThan(0);
  });

  it("passes when all required questions are answered", () => {
    const errors = validateAnswers({
      "filing-type": ["personal"],
      "income-sources": ["salary"],
      "help-preference": ["myself"],
    });
    expect(errors).toEqual([]);
  });
});
