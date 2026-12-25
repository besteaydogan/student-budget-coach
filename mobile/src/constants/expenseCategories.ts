import type { MaterialIcons } from "@expo/vector-icons";
import type { ExpenseCategory } from "../types/api";
import { strings } from "./strings";

export type ExpenseCategoryOption = {
  label: string;
  value: ExpenseCategory;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  surfaceColor: string;
};

export const expenseCategories: ExpenseCategoryOption[] = [
  {
    label: strings.categories.food,
    value: "food",
    icon: "restaurant",
    color: "#006a3f",
    surfaceColor: "#dff5e8"
  },
  {
    label: strings.categories.transport,
    value: "transport",
    icon: "commute",
    color: "#315da8",
    surfaceColor: "#d3e4fe"
  },
  {
    label: strings.categories.social,
    value: "social",
    icon: "celebration",
    color: "#8a4f00",
    surfaceColor: "#ffe1b8"
  },
  {
    label: strings.categories.bills,
    value: "bills",
    icon: "receipt-long",
    color: "#6f43a8",
    surfaceColor: "#eadcff"
  },
  {
    label: strings.categories.education,
    value: "education",
    icon: "school",
    color: "#8b1d2c",
    surfaceColor: "#ffd9df"
  },
  {
    label: strings.categories.rent,
    value: "rent",
    icon: "home",
    color: "#00687a",
    surfaceColor: "#cdeef5"
  },
  {
    label: strings.categories.groceries,
    value: "groceries",
    icon: "local-grocery-store",
    color: "#4c6700",
    surfaceColor: "#e4f2c0"
  },
  {
    label: strings.categories.other,
    value: "other",
    icon: "more-horiz",
    color: "#565e74",
    surfaceColor: "#e2e6f0"
  }
];

export function getExpenseCategory(value: ExpenseCategory): ExpenseCategoryOption {
  return (
    expenseCategories.find((item) => item.value === value) ??
    expenseCategories[expenseCategories.length - 1]
  );
}
