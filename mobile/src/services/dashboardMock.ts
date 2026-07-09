import type { ComponentProps } from "react";
import { MaterialIcons } from "@expo/vector-icons";

type MaterialIconName = ComponentProps<typeof MaterialIcons>["name"];

export type DashboardTransactionType = "income" | "expense";

export type DashboardCategorySpending = {
  name: string;
  amount: number;
  budget: number;
  icon: MaterialIconName;
  color: string;
  surfaceColor: string;
};

export type DashboardTransaction = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  type: DashboardTransactionType;
  icon: MaterialIconName;
};

export type DashboardSummaryMock = {
  userName: string;
  statementDate: string;
  total_income: number;
  total_expense: number;
  remaining_budget: number;
  monthly_budget: number;
  budget_usage_percent: number;
  resetLabel: string;
  spending_by_category: DashboardCategorySpending[];
  recent_transactions: DashboardTransaction[];
};

export const dashboardMock: DashboardSummaryMock = {
  userName: "Alex",
  statementDate: "October 24, 2024",
  total_income: 24000,
  total_expense: 11545,
  remaining_budget: 12455,
  monthly_budget: 15000,
  budget_usage_percent: 77,
  resetLabel: "Resets in 7 days",
  spending_by_category: [
    {
      name: "Food",
      amount: 3250,
      budget: 4200,
      icon: "restaurant",
      color: "#006a3f",
      surfaceColor: "#dff5e8"
    },
    {
      name: "Transport",
      amount: 1480,
      budget: 2200,
      icon: "train",
      color: "#315da8",
      surfaceColor: "#d3e4fe"
    },
    {
      name: "Social",
      amount: 1875,
      budget: 2500,
      icon: "groups",
      color: "#8a4f00",
      surfaceColor: "#ffe1b8"
    },
    {
      name: "Bills",
      amount: 2950,
      budget: 3200,
      icon: "receipt-long",
      color: "#6f43a8",
      surfaceColor: "#eadcff"
    },
    {
      name: "Education",
      amount: 1990,
      budget: 2900,
      icon: "menu-book",
      color: "#8b1d2c",
      surfaceColor: "#ffd9df"
    }
  ],
  recent_transactions: [
    {
      id: "tx-1",
      title: "Campus Cafe",
      category: "Food",
      amount: -125,
      date: "Today, 12:30",
      type: "expense",
      icon: "restaurant"
    },
    {
      id: "tx-2",
      title: "Transit Pass",
      category: "Transport",
      amount: -450,
      date: "Yesterday",
      type: "expense",
      icon: "train"
    },
    {
      id: "tx-3",
      title: "Tutoring Gig",
      category: "Income",
      amount: 1200,
      date: "Oct 22, 2024",
      type: "income",
      icon: "work"
    },
    {
      id: "tx-4",
      title: "University Bookstore",
      category: "Education",
      amount: -850,
      date: "Oct 20, 2024",
      type: "expense",
      icon: "menu-book"
    }
  ]
};

export function formatCurrency(value: number) {
  const sign = value < 0 ? "-" : "";
  const absoluteValue = Math.abs(value);

  return `${sign}₺${absoluteValue.toLocaleString("tr-TR", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0
  })}`;
}
