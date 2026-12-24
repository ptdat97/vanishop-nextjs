import { formatAmount } from "lib/catalog/money";
import { describe, expect, it } from "vitest";

const vnd = { exponent: 0, thousands_separator: ".", decimal_separator: ",", symbol: "₫", symbol_first: false };
const usd = { exponent: 2, thousands_separator: ",", decimal_separator: ".", symbol: "$", symbol_first: true };

describe("formatAmount", () => {
  it("định dạng như `formatted` của VaniShop", () => {
    expect(formatAmount(500_000, vnd)).toBe("500.000 ₫");
    expect(formatAmount(0, vnd)).toBe("0 ₫");
    expect(formatAmount(1_234_567, usd)).toBe("$12,345.67");
    expect(formatAmount(5, usd)).toBe("$0.05");
  });
});
