import { describe, expect, it } from "vitest";
import type { Expense, Income } from "../types/api";
import {
  filterTransactions,
  getTransactionOption,
  mergeTransactions
} from "./transactions";

const base = { note: null, updated_at: "2026-07-06T12:00:00Z" };
const expense = (
  id: string,
  day: string,
  createdAt: string,
  category: Expense["category"] = "food"
): Expense => ({
  ...base,
  amount: 10,
  category,
  created_at: createdAt,
  expense_date: day,
  id
});
const income = (id: string, day: string, createdAt: string): Income => ({
  ...base,
  amount: 20,
  created_at: createdAt,
  id,
  income_date: day,
  source: "part_time_job"
});

describe("mergeTransactions", () => {
  const merged = mergeTransactions(
    [
      expense("old", "2026-07-01", "2026-07-09T09:00:00Z"),
      expense("lunch", "2026-07-06", "2026-07-06T10:00:00Z", "social")
    ],
    [income("pay", "2026-07-06", "2026-07-06T11:00:00Z")]
  );

  it("sorts by day, then by the time it was added", () => {
    expect(merged.map((item) => item.id)).toEqual(["pay", "lunch", "old"]);
  });

  it.each([
    ["all", ["pay", "lunch", "old"]],
    ["income", ["pay"]],
    ["food", ["old"]],
    ["rent", []]
  ] as const)("filters by %s", (filter, ids) => {
    expect(filterTransactions(merged, filter).map((item) => item.id)).toEqual(ids);
  });

  it("names the category or the income type", () => {
    expect(merged.map((item) => getTransactionOption(item).label)).toEqual([
      "Yarı Zamanlı İş",
      "Sosyal",
      "Yemek"
    ]);
  });
});
