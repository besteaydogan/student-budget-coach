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

/** Turns a stored amount into text that parseAmount reads back unchanged. */
export function toAmountInput(value: number): string {
  return String(value).replace(".", ",");
}
