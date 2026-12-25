import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "../services/dashboardApi";
import { getSpendingByCategory } from "../services/insightApi";
import { getProfile } from "../services/profileApi";
import { queryKeys } from "../services/queryClient";
import type { YearMonthString } from "../types/api";

export function useDashboardSummary(month: YearMonthString) {
  return useQuery({
    queryFn: () => getDashboardSummary({ month }),
    queryKey: queryKeys.dashboard(month)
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
