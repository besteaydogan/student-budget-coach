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
