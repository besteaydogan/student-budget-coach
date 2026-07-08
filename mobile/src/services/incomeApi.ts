import { apiClient, type ApiRequestOptions } from "./apiClient";
import type {
  CreateIncomeInput,
  DeleteResponse,
  Income,
  ListIncomesParams,
  ListIncomesResponse,
  UpdateIncomeInput,
  UUIDString
} from "../types/api";

const INCOMES_PATH = "/incomes";

export function listIncomes(
  params?: ListIncomesParams,
  options?: ApiRequestOptions
): Promise<ListIncomesResponse> {
  return apiClient.get<ListIncomesResponse>(INCOMES_PATH, params, options);
}

export function createIncome(
  input: CreateIncomeInput,
  options?: ApiRequestOptions
): Promise<Income> {
  return apiClient.post<Income, CreateIncomeInput>(
    INCOMES_PATH,
    input,
    options
  );
}

export function updateIncome(
  incomeId: UUIDString,
  input: UpdateIncomeInput,
  options?: ApiRequestOptions
): Promise<Income> {
  return apiClient.patch<Income, UpdateIncomeInput>(
    `${INCOMES_PATH}/${incomeId}`,
    input,
    options
  );
}

export function deleteIncome(
  incomeId: UUIDString,
  options?: ApiRequestOptions
): Promise<DeleteResponse> {
  return apiClient.delete<DeleteResponse>(`${INCOMES_PATH}/${incomeId}`, options);
}
