import { describe, expect, it } from "vitest";
import {
  formatCurrency,
  getAmountError,
  parseAmount,
  toAmountInput
} from "./money";

describe("parseAmount", () => {
  it.each([
    ["1.234,50", 1234.5],
    ["1.500", 1500],
    ["1.234.567", 1234567],
    ["1234,5", 1234.5],
    ["1500", 1500],
    ["12.50", 12.5],
    ["0,99", 0.99],
    [" ₺ 1.250,00 ", 1250],
    ["-5", -5],
    ["0", 0]
  ])("reads %s as %d", (text, expected) => {
    expect(parseAmount(text)).toBe(expected);
  });

  it.each(["", "abc", "1,234.50", "1.23,4", "12,345", "0.500", "1,2,3", "12,", "1e5"])(
    "rejects %j",
    (text) => {
      expect(parseAmount(text)).toBeNull();
    }
  );
});

describe("formatCurrency", () => {
  it.each([
    [1500, "₺1.500"],
    [1234.5, "₺1.234,50"],
    [-250, "-₺250"],
    [0, "₺0"],
    [-0.001, "₺0"],
    [99.999, "₺100"]
  ])("formats %d as %s", (value, expected) => {
    expect(formatCurrency(value)).toBe(expected);
  });
});

describe("toAmountInput", () => {
  it.each([1500, 1234.5, 0.99])("round-trips %d", (value) => {
    expect(parseAmount(toAmountInput(value))).toBe(value);
  });
});

describe("getAmountError", () => {
  it.each([
    ["  ", "Amount is required."],
    ["abc", "Amount must be a number like 1.234,50."],
    ["0", "Amount must be greater than 0."],
    ["-5", "Amount must be greater than 0."],
    ["10.000.000.000", "Amount is too large."],
    ["9.999.999.999,99", null],
    ["0,01", null]
  ])("checks %j", (text, expected) => {
    expect(getAmountError(text)).toBe(expected);
  });
});
