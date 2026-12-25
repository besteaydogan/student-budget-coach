import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { listExpenses } from "../services/expenseApi";
import { listIncomes } from "../services/incomeApi";
import { queryKeys } from "../services/queryClient";
import type { YearMonthString } from "../types/api";
import { mergeTransactions } from "../utils/transactions";

/** Expenses and incomes of one month in a single list. */
export function useTransactions(month: YearMonthString) {
  const expenses = useQuery({
    queryFn: () => listExpenses({ month }),
    queryKey: queryKeys.expenses(month)
  });
  const incomes = useQuery({
    queryFn: () => listIncomes({ month }),
    queryKey: queryKeys.incomes(month)
  });
  const transactions = useMemo(
    () =>
      expenses.data && incomes.data
        ? mergeTransactions(expenses.data.items, incomes.data.items)
        : undefined,
    [expenses.data, incomes.data]
  );

  return {
    error: expenses.error ?? incomes.error,
    refetch: () => Promise.all([expenses.refetch(), incomes.refetch()]),
    transactions
  };
}
