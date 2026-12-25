import { QueryClient } from "@tanstack/react-query";
import type { YearMonthString } from "../types/api";
import { ApiError } from "./apiClient";

const MAX_RETRIES = 2;

/** Keys start with the resource name, so one prefix refreshes all its months. */
export const queryKeys = {
  budget: (month: YearMonthString) => ["budget", month] as const,
  dashboard: (month: YearMonthString) => ["dashboard", month] as const,
  expenses: (month: YearMonthString) => ["expenses", month] as const,
  incomes: (month: YearMonthString) => ["incomes", month] as const,
  monthlyTrend: (months: number) => ["insights", "trend", months] as const,
  profile: () => ["profile"] as const,
  recommendations: (month: YearMonthString) =>
    ["insights", "recommendations", month] as const,
  spendingByCategory: (month: YearMonthString) =>
    ["insights", "categories", month] as const
};

/**
 * Refresh rule after a successful save: everything calculated from the changed
 * record is refetched, for every month, because an edit can move a record from
 * one month to another.
 */
const affectedResources = {
  budget: ["budget", "dashboard", "insights", "profile"],
  expense: ["expenses", "dashboard", "budget", "insights"],
  income: ["incomes", "dashboard", "insights"],
  profile: ["profile"]
} as const;

export function refreshAfterSave(
  client: QueryClient,
  changed: keyof typeof affectedResources
): Promise<unknown> {
  return Promise.all(
    affectedResources[changed].map((resource) =>
      client.invalidateQueries({ queryKey: [resource] })
    )
  );
}

/** A 4xx answer will not change by asking again; other failures might. */
export function shouldRetry(failureCount: number, error: Error): boolean {
  const isClientError =
    error instanceof ApiError && error.status >= 400 && error.status < 500;

  return !isClientError && failureCount < MAX_RETRIES;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: shouldRetry,
      staleTime: 30_000
    }
  }
});
