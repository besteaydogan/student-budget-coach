import { strings } from "../constants/strings";
const CURRENCY_SYMBOL = "₺";

/**
 * Reads an amount typed with Turkish separators: "." groups thousands and ","
 * starts the decimals. Phones whose keypad only offers "." are covered too:
 * "12.50" is a decimal, while "1.500" is one thousand five hundred.
 * Returns null when the text is not an unambiguous amount.
 */
export function parseAmount(value: string): number | null {
  const text = value.replace(/\s|₺|TL/gi, "");
  let normalized: string;

  if (/^-?([1-9]\d{0,2}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(text)) {
    normalized = text.replace(/\./g, "").replace(",", ".");
  } else if (/^-?\d+\.\d{1,2}$/.test(text)) {
    normalized = text;
  } else {
    return null;
  }

  return Number(normalized);
}

/** Formats an amount for display; decimals appear only when there are any. */
export function formatCurrency(value: number): string {
  const rounded = Math.round(Math.abs(value) * 100) / 100;
  const sign = value < 0 && rounded > 0 ? "-" : "";
  const fractionDigits = Number.isInteger(rounded) ? 0 : 2;

  return `${sign}${CURRENCY_SYMBOL}${rounded.toLocaleString("tr-TR", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: fractionDigits
  })}`;
}

/** Turkish puts the sign first: 75 becomes "%75". */
export function formatPercent(value: number): string {
  return `%${value}`;
}

/** Turns a stored amount into text that parseAmount reads back unchanged. */
export function toAmountInput(value: number): string {
  return String(value).replace(".", ",");
}

/** The largest amount the API stores: 12 digits, two of them decimals. */
const MAX_AMOUNT = 9_999_999_999.99;

/** Explains what is wrong with a typed amount, or returns null. */
export function getAmountError(value: string, label = strings.form.amount): string | null {
  if (!value.trim()) {
    return strings.amountErrors.required(label);
  }

  const amount = parseAmount(value);

  if (amount === null) {
    return strings.amountErrors.invalid(label);
  }

  if (amount <= 0) {
    return strings.amountErrors.notPositive(label);
  }

  return amount > MAX_AMOUNT ? strings.amountErrors.tooLarge(label) : null;
}
