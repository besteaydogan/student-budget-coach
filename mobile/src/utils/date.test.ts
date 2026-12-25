import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  formatDate,
  formatMonth,
  getDaysUntilNextMonth,
  getLocalDate,
  getLocalMonth,
  parseLocalDate,
  shiftMonth
} from "./date";

// vitest.config.mts runs the tests in Europe/Istanbul (UTC+3).
describe("local day and month", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("gives today's date at 01:00, when UTC is still on yesterday", () => {
    vi.setSystemTime(new Date("2026-07-15T01:00:00+03:00"));

    expect(new Date().toISOString().slice(0, 10)).toBe("2026-07-14");
    expect(getLocalDate()).toBe("2026-07-15");
  });

  it("gives the new month and year right after midnight", () => {
    vi.setSystemTime(new Date("2027-01-01T00:30:00+03:00"));

    expect(getLocalDate()).toBe("2027-01-01");
    expect(getLocalMonth()).toBe("2027-01");
  });
});

describe("picked dates", () => {
  it.each(["2026-07-01", "2026-12-31", "2028-02-29"])(
    "keeps %s on the same day",
    (value) => {
      expect(getLocalDate(parseLocalDate(value))).toBe(value);
    }
  );

  it("formats a date for display", () => {
    expect(formatDate("2026-07-05")).toBe("5 Tem 2026");
  });
});

describe("month steps", () => {
  it.each([
    ["2026-01", -1, "2025-12"],
    ["2026-12", 1, "2027-01"],
    ["2026-03", -1, "2026-02"]
  ])("moves %s by %d", (month, by, expected) => {
    expect(shiftMonth(month, by)).toBe(expected);
  });

  it("formats a month for display", () => {
    expect(formatMonth("2026-07")).toBe("Temmuz 2026");
  });
});

describe("getDaysUntilNextMonth", () => {
  it.each([
    [new Date(2026, 6, 1), 31],
    [new Date(2026, 6, 31), 1],
    [new Date(2028, 1, 28), 2]
  ])("counts from %s", (date, expected) => {
    expect(getDaysUntilNextMonth(date)).toBe(expected);
  });
});
