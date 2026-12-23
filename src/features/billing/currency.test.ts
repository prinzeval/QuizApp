import { describe, expect, it } from "vitest";
import { currencyFor, formatCredits, formatUsd } from "./currency.ts";

describe("currencyFor", () => {
  it("uses the region of the browser language", () => {
    expect(currencyFor("en-GB")).toBe("GBP");
    expect(currencyFor("de-DE")).toBe("EUR");
    expect(currencyFor("en-NG")).toBe("NGN");
  });
  it("falls back to dollars", () => {
    expect(currencyFor("en")).toBe("USD");
    expect(currencyFor("not a language")).toBe("USD");
  });
});

it("never shows small usage as zero", () => {
  expect(formatCredits(0.02)).toBe("<0.1");
  expect(formatCredits(0)).toBe("0");
});

it("formats prices", () => {
  expect(formatUsd(2500)).toBe("$25");
});
