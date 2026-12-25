import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getLocalDate, getLocalMonth } from "./date";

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
