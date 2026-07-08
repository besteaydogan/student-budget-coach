import { apiClient, type ApiRequestOptions } from "./apiClient";
import type {
  Budget,
  GetBudgetParams,
  UpsertBudgetInput
} from "../types/api";

const CURRENT_BUDGET_PATH = "/budgets/current";

export function getBudget(
  params?: GetBudgetParams,
  options?: ApiRequestOptions
): Promise<Budget> {
  return apiClient.get<Budget>(CURRENT_BUDGET_PATH, params, options);
}

export function upsertBudget(
  input: UpsertBudgetInput,
  options?: ApiRequestOptions
): Promise<Budget> {
  return apiClient.put<Budget, UpsertBudgetInput>(
    CURRENT_BUDGET_PATH,
    input,
    options
  );
}
