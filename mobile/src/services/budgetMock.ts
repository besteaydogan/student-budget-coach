import type { ComponentProps } from "react";
import { MaterialIcons } from "@expo/vector-icons";

type MaterialIconName = ComponentProps<typeof MaterialIcons>["name"];

export type CategoryBudgetMock = {
  name: string;
  budget: number;
  spent: number;
  icon: MaterialIconName;
  color: string;
  surfaceColor: string;
};

export type BudgetSummaryMock = {
  monthLabel: string;
  monthly_budget: number;
  total_spent: number;
  remaining_budget: number;
  usage_percent: number;
  category_budgets: CategoryBudgetMock[];
};

export const budgetMock: BudgetSummaryMock = {
  monthLabel: "October 2024",
  monthly_budget: 15000,
  total_spent: 11545,
  remaining_budget: 3455,
  usage_percent: 77,
  category_budgets: [
    {
      name: "Food",
      budget: 4200,
      spent: 3250,
      icon: "restaurant",
      color: "#006a3f",
      surfaceColor: "#dff5e8"
    },
    {
      name: "Transport",
      budget: 2200,
      spent: 1480,
      icon: "train",
      color: "#315da8",
      surfaceColor: "#d3e4fe"
    },
    {
      name: "Social",
      budget: 2500,
      spent: 1875,
      icon: "groups",
      color: "#8a4f00",
      surfaceColor: "#ffe1b8"
    },
    {
      name: "Bills",
      budget: 3200,
      spent: 2950,
      icon: "receipt-long",
      color: "#6f43a8",
      surfaceColor: "#eadcff"
    },
    {
      name: "Education",
      budget: 2900,
      spent: 1990,
      icon: "menu-book",
      color: "#8b1d2c",
      surfaceColor: "#ffd9df"
    }
  ]
};

export function formatBudgetCurrency(value: number) {
  return `₺${Math.max(0, value).toLocaleString("tr-TR", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  })}`;
}
