import { useQuery } from "@tanstack/react-query";
import { getBudget } from "../services/budgetApi";
import { getDashboardSummary } from "../services/dashboardApi";
import {
  getMonthlyTrend,
  getRecommendations,
  getSpendingByCategory
} from "../services/insightApi";
import { getProfile } from "../services/profileApi";
import { queryKeys } from "../services/queryClient";
import type { YearMonthString } from "../types/api";

export function useDashboardSummary(month: YearMonthString) {
  return useQuery({
    queryFn: () => getDashboardSummary({ month }),
    queryKey: queryKeys.dashboard(month)
  });
}

export function useBudget(month: YearMonthString) {
  return useQuery({
    queryFn: () => getBudget({ month }),
    queryKey: queryKeys.budget(month)
  });
}

export function useSpendingByCategory(month: YearMonthString) {
  return useQuery({
    queryFn: () => getSpendingByCategory({ month }),
    queryKey: queryKeys.spendingByCategory(month)
  });
}

export function useProfile() {
  return useQuery({
    queryFn: () => getProfile(),
    queryKey: queryKeys.profile()
  });
}

export function useMonthlyTrend(months: number) {
  return useQuery({
    queryFn: () => getMonthlyTrend({ months }),
    queryKey: queryKeys.monthlyTrend(months)
  });
}

export function useRecommendations(month: YearMonthString) {
  return useQuery({
    queryFn: () => getRecommendations({ month }),
    queryKey: queryKeys.recommendations(month)
  });
}
