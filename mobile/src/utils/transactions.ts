import type { MaterialIcons } from "@expo/vector-icons";
import { expenseCategories } from "../constants/expenseCategories";
import { incomeTypes } from "../constants/incomeTypes";
import { strings } from "../constants/strings";
import type {
  Expense,
  ExpenseCategory,
  Income,
  RecentTransaction
} from "../types/api";

/** Expenses can be narrowed to one category; incomes are one group. */
export type TransactionFilter = "all" | "income" | ExpenseCategory;

type TransactionOption = {
  icon: keyof typeof MaterialIcons.glyphMap;
  label: string;
};

/** Label and icon of the record's category or income type. */
export function getTransactionOption({
  category,
  source,
  type
}: Pick<RecentTransaction, "category" | "source" | "type">): TransactionOption {
  const options =
    type === "income"
      ? incomeTypes.filter((item) => item.value === source)
      : expenseCategories.filter((item) => item.value === category);

  return options[0] ?? { icon: "category", label: strings.categories.other };
}

/** One list, newest day first; within a day the last added comes first. */
export function mergeTransactions(
  expenses: Expense[],
  incomes: Income[]
): RecentTransaction[] {
  const rows = [
    ...expenses.map((expense) => ({
      createdAt: expense.created_at,
      transaction: {
        amount: expense.amount,
        category: expense.category,
        id: expense.id,
        note: expense.note,
        source: null,
        transaction_date: expense.expense_date,
        type: "expense" as const
      }
    })),
    ...incomes.map((income) => ({
      createdAt: income.created_at,
      transaction: {
        amount: income.amount,
        category: null,
        id: income.id,
        note: income.note,
        source: income.source,
        transaction_date: income.income_date,
        type: "income" as const
      }
    }))
  ];

  return rows
    .sort(
      (a, b) =>
        b.transaction.transaction_date.localeCompare(
          a.transaction.transaction_date
        ) || b.createdAt.localeCompare(a.createdAt)
    )
    .map((row) => row.transaction);
}

export function filterTransactions(
  transactions: RecentTransaction[],
  filter: TransactionFilter
): RecentTransaction[] {
  if (filter === "all") {
    return transactions;
  }

  return transactions.filter((item) =>
    filter === "income" ? item.type === "income" : item.category === filter
  );
}
