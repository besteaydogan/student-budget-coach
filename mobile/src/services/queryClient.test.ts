import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { ApiError } from "./apiClient";
import { queryKeys, refreshAfterSave, shouldRetry } from "./queryClient";

describe("refreshAfterSave", () => {
  it("marks every month touched by an expense as stale, and nothing else", async () => {
    const client = new QueryClient();
    const june = queryKeys.dashboard("2026-06");
    const july = queryKeys.dashboard("2026-07");
    const categories = queryKeys.spendingByCategory("2026-07");
    const incomes = queryKeys.incomes("2026-07");

    for (const key of [june, july, categories, incomes]) {
      client.setQueryData(key, {});
    }

    await refreshAfterSave(client, "expense");

    expect(client.getQueryState(june)?.isInvalidated).toBe(true);
    expect(client.getQueryState(july)?.isInvalidated).toBe(true);
    expect(client.getQueryState(categories)?.isInvalidated).toBe(true);
    expect(client.getQueryState(incomes)?.isInvalidated).toBe(false);
  });
});

describe("shouldRetry", () => {
  it("retries network and server failures a limited number of times", () => {
    expect(shouldRetry(0, new ApiError("offline", 0))).toBe(true);
    expect(shouldRetry(1, new ApiError("server", 503))).toBe(true);
    expect(shouldRetry(2, new ApiError("server", 503))).toBe(false);
  });

  it("does not retry client errors", () => {
    expect(shouldRetry(0, new ApiError("invalid", 422))).toBe(false);
  });
});
