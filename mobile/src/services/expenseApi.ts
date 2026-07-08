import { apiClient, type ApiRequestOptions } from "./apiClient";
import type {
  CreateExpenseInput,
  DeleteResponse,
  Expense,
  ListExpensesParams,
  ListExpensesResponse,
  UpdateExpenseInput,
  UUIDString
} from "../types/api";

const EXPENSES_PATH = "/expenses";

export function listExpenses(
  params?: ListExpensesParams,
  options?: ApiRequestOptions
): Promise<ListExpensesResponse> {
  return apiClient.get<ListExpensesResponse>(EXPENSES_PATH, params, options);
}

export function createExpense(
  input: CreateExpenseInput,
  options?: ApiRequestOptions
): Promise<Expense> {
  return apiClient.post<Expense, CreateExpenseInput>(
    EXPENSES_PATH,
    input,
    options
  );
}

export function updateExpense(
  expenseId: UUIDString,
  input: UpdateExpenseInput,
  options?: ApiRequestOptions
): Promise<Expense> {
  return apiClient.patch<Expense, UpdateExpenseInput>(
    `${EXPENSES_PATH}/${expenseId}`,
    input,
    options
  );
}

export function deleteExpense(
  expenseId: UUIDString,
  options?: ApiRequestOptions
): Promise<DeleteResponse> {
  return apiClient.delete<DeleteResponse>(
    `${EXPENSES_PATH}/${expenseId}`,
    options
  );
}
