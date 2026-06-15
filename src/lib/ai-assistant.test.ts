import { describe, it, expect } from "vitest";
import { processMessage } from "@/lib/ai-assistant";

/**
 * Unit tests for the simulated assistant: intent routing + AI safety guard.
 */
describe("processMessage() — safety guard", () => {
  it("never guarantees a refund and returns a safe disclaimer", () => {
    const res = processMessage("Can you guarantee I will get a refund?");
    expect(res.reply.toLowerCase()).toContain("cannot guarantee");
    expect(res.reply.toLowerCase()).toContain("consult a qualified tax professional");
  });

  it("refuses to confirm eligibility with certainty", () => {
    const res = processMessage("Do I qualify for the medical expense credit?");
    expect(res.reply.toLowerCase()).toContain("can't confirm");
  });

  it("refuses to promise tax-authority acceptance", () => {
    const res = processMessage("Will the CRA accept my return?");
    expect(res.reply.toLowerCase()).toContain("can't promise");
  });
});

describe("processMessage() — intents", () => {
  it("greets the user", () => {
    const res = processMessage("hello");
    expect(res.reply).toContain("TaxAdvisor assistant");
  });

  it("recommends Deluxe for salary + donations", () => {
    const res = processMessage(
      "I have salary income and donations. Which product should I use?",
    );
    expect(res.reply).toContain("Deluxe");
    expect(res.suggestedProducts?.some((p) => p.id === "deluxe")).toBe(true);
  });

  it("compares two named products", () => {
    const res = processMessage("Compare Premier and Self-Employed");
    expect(res.reply).toContain("Premier");
    expect(res.reply).toContain("Self-Employed");
  });

  it("handles an empty message gracefully", () => {
    const res = processMessage("   ");
    expect(res.reply.length).toBeGreaterThan(0);
  });
});
