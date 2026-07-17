import type { MaterialIcons } from "@expo/vector-icons";

export type InsightSeverity = "positive" | "warning" | "info" | "danger";

export type RecommendationMock = {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
  category: string;
  actionLabel?: string;
};

export type CategoryInsightMock = {
  id: string;
  name: string;
  amount: number;
  changePercent: number;
  note: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  color: string;
  surfaceColor: string;
};

export type SpendingAlertMock = {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
};

export type TrendPointMock = {
  label: string;
  amount: number;
};

export type TrendSummaryMock = {
  title: string;
  description: string;
  changeLabel: string;
  direction: "up" | "down";
  points: TrendPointMock[];
};

export type InsightSummaryMock = {
  monthLabel: string;
  total_spent: number;
  budget_limit: number;
  remaining_budget: number;
  spending_change_percent: number;
  transaction_count: number;
};

export type InsightsMock = {
  userName: string;
  monthly_summary: InsightSummaryMock;
  recommendations: RecommendationMock[];
  category_insights: CategoryInsightMock[];
  spending_alerts: SpendingAlertMock[];
  trend_summary: TrendSummaryMock;
};

export const insightsMock: InsightsMock = {
  userName: "Beste",
  monthly_summary: {
    monthLabel: "July 2026",
    total_spent: 1248.5,
    budget_limit: 1800,
    remaining_budget: 551.5,
    spending_change_percent: -12,
    transaction_count: 38
  },
  recommendations: [
    {
      id: "budget-usage",
      title: "Budget usage is healthy",
      description:
        "You have used 69% of this month's budget. Keep the same pace and you should finish July with room to spare.",
      severity: "positive",
      category: "Budget",
      actionLabel: "View budget"
    },
    {
      id: "food-transport-social",
      title: "Food and transport are driving spend",
      description:
        "Food, transport and social plans make up most of the week. Try grouping errands and planning two lower-cost meals.",
      severity: "warning",
      category: "Food",
      actionLabel: "Review categories"
    },
    {
      id: "saving",
      title: "Small saving window",
      description:
        "Moving 10% of the remaining budget into savings would still leave enough for your usual weekly spending.",
      severity: "info",
      category: "Savings",
      actionLabel: "Set aside"
    },
    {
      id: "log-reminder",
      title: "Add today's cash expenses",
      description:
        "No expense was added today. A quick update keeps your coaching cards accurate for the rest of the month.",
      severity: "danger",
      category: "Tracking",
      actionLabel: "Add expense"
    }
  ],
  category_insights: [
    {
      id: "food",
      name: "Food",
      amount: 420,
      changePercent: -15,
      note: "Meal planning is reducing small purchases.",
      icon: "restaurant",
      color: "#006a3f",
      surfaceColor: "#dff5e8"
    },
    {
      id: "transport",
      name: "Transport",
      amount: 185,
      changePercent: 8,
      note: "Ride share use increased this week.",
      icon: "directions-bus",
      color: "#3f465c",
      surfaceColor: "#dae2fd"
    },
    {
      id: "social",
      name: "Social",
      amount: 260,
      changePercent: 18,
      note: "Weekend plans are trending above average.",
      icon: "groups",
      color: "#ba1a1a",
      surfaceColor: "#ffdad6"
    }
  ],
  spending_alerts: [
    {
      id: "subscription-alert",
      title: "Subscriptions changed",
      description:
        "Two recurring payments posted this week. Check whether both are still useful.",
      severity: "info"
    },
    {
      id: "social-alert",
      title: "Social category needs attention",
      description:
        "Social spending is 18% higher than last month at the same point.",
      severity: "warning"
    }
  ],
  trend_summary: {
    title: "Daily spending trend",
    description:
      "Spending dipped after mid-month, with one clear spike around weekend plans.",
    changeLabel: "12% lower than last month",
    direction: "down",
    points: [
      { label: "Jul 1", amount: 72 },
      { label: "Jul 5", amount: 54 },
      { label: "Jul 10", amount: 86 },
      { label: "Jul 15", amount: 42 },
      { label: "Jul 20", amount: 95 },
      { label: "Jul 25", amount: 61 },
      { label: "Jul 31", amount: 48 }
    ]
  }
};

export function formatInsightCurrency(amount: number) {
  return new Intl.NumberFormat("tr-TR", {
    currency: "TRY",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    style: "currency"
  }).format(amount);
}
