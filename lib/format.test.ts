import { describe, expect, it } from "vitest";
import { formatMoney, formatQuantity, toPoisha } from "./format";

describe("formatMoney (integer poisha)", () => {
  it("formats with the taka sign, Latin digits and lakh grouping", () => {
    expect(formatMoney("1234550")).toBe("৳ 12,345.50");
    expect(formatMoney(98765432100n)).toBe("৳ 98,76,54,321.00");
    expect(formatMoney(5)).toBe("৳ 0.05");
    expect(formatMoney(0)).toBe("৳ 0.00");
  });

  it("puts the minus sign before the symbol", () => {
    expect(formatMoney(-45050)).toBe("-৳ 450.50");
  });

  it("can omit the symbol", () => {
    expect(formatMoney(1250000, { symbol: false })).toBe("12,500.00");
  });

  it("is exact beyond Number.MAX_SAFE_INTEGER", () => {
    expect(formatMoney("900719925474099312")).toBe("৳ 9,00,71,99,25,47,40,993.12");
  });

  it("rejects non-integer poisha", () => {
    expect(() => toPoisha("12.5")).toThrow(RangeError);
    expect(() => toPoisha(1.5)).toThrow(RangeError);
    expect(() => toPoisha("abc")).toThrow(RangeError);
  });
});

describe("formatQuantity (base units)", () => {
  const labels = { pack: "ctn", unit: "pcs" };

  it("splits into packs and loose units", () => {
    expect(formatQuantity(53, 24, labels)).toBe("2 ctn 5 pcs");
    expect(formatQuantity(48, 24, labels)).toBe("2 ctn");
    expect(formatQuantity(5, 24, labels)).toBe("5 pcs");
    expect(formatQuantity(7, 1, labels)).toBe("7 pcs");
    expect(formatQuantity(-30, 24, labels)).toBe("-1 ctn 6 pcs");
  });

  it("rejects fractional quantities", () => {
    expect(() => formatQuantity(1.5, 24, labels)).toThrow(RangeError);
    expect(() => formatQuantity(1, 0, labels)).toThrow(RangeError);
  });
});
