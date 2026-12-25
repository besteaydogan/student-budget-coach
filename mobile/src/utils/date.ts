import type { ISODateString, YearMonthString } from "../types/api";

function pad(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

/**
 * The calendar day on the user's device. toISOString() would give the UTC day,
 * which in Türkiye is still yesterday between 00:00 and 03:00.
 */
export function getLocalDate(date: Date = new Date()): ISODateString {
  return `${getLocalMonth(date)}-${pad(date.getDate())}`;
}

/** The calendar month on the user's device, as YYYY-MM. */
export function getLocalMonth(date: Date = new Date()): YearMonthString {
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}`;
}

/** Midnight on the device; new Date("2026-07-15") would be midnight in UTC. */
export function parseLocalDate(value: ISODateString): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

/** "2026-07-05" becomes "5 Tem 2026". */
export function formatDate(value: ISODateString): string {
  return parseLocalDate(value).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

/** "2026-01" moved by -1 becomes "2025-12". */
export function shiftMonth(month: YearMonthString, by: number): YearMonthString {
  const [year, monthNumber] = month.split("-").map(Number);
  return getLocalMonth(new Date(year, monthNumber - 1 + by, 1));
}

/** "2026-07" becomes "Temmuz 2026". */
export function formatMonth(month: YearMonthString): string {
  return parseLocalDate(`${month}-01`).toLocaleDateString("tr-TR", {
    month: "long",
    year: "numeric"
  });
}

/** Days until the next month starts: 1 on the last day of a month. */
export function getDaysUntilNextMonth(date: Date = new Date()): number {
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  return lastDay - date.getDate() + 1;
}

/** "2026-07" becomes "Tem", for chart labels. */
export function formatShortMonth(month: YearMonthString): string {
  return parseLocalDate(`${month}-01`).toLocaleDateString("tr-TR", {
    month: "short"
  });
}
