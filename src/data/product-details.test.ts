import { describe, it, expect } from "vitest";
import { getProductDetails, PRODUCT_DETAILS } from "@/data/product-details";
import type { Product } from "@/lib/types";

/**
 * Tests for the plain-language Supports / Does-not-support copy used on the
 * Products and Compare pages.
 */
describe("getProductDetails()", () => {
  it("returns the exact Nil Corporate Return bullets", () => {
    const nil = { id: "nil-corporate" } as Product;
    const { highlights, limitations } = getProductDetails(nil);

    expect(highlights).toEqual([
      "Incorporated company filing",
      "No-revenue company",
      "Nil return",
    ]);
    expect(limitations).toContain("Personal tax return");
    expect(limitations).toContain("Companies with revenue");
  });

  it("provides explicit copy for all eight catalog products", () => {
    for (const id of [
      "free",
      "deluxe",
      "premier",
      "self-employed",
      "expert-assist",
      "expert-full-service",
      "business-corporate",
      "nil-corporate",
    ]) {
      expect(PRODUCT_DETAILS[id]).toBeDefined();
      expect(PRODUCT_DETAILS[id].highlights.length).toBeGreaterThan(0);
    }
  });

  it("falls back to feature-derived lists for unknown products", () => {
    const custom = {
      id: "custom-product",
      supports: {
        salaryIncome: true,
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
      },
    } as Product;

    const { highlights, limitations } = getProductDetails(custom);
    expect(highlights).toContain("Salary / employment income");
    expect(limitations.length).toBeGreaterThan(0);
  });
});
