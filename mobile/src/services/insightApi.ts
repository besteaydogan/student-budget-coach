import { apiClient, type ApiRequestOptions } from "./apiClient";
import type {
  MonthlyTrendParams,
  MonthlyTrendResponse,
  RecommendationsParams,
  RecommendationsResponse,
  SpendingByCategoryParams,
  SpendingByCategoryResponse
} from "../types/api";

const SPENDING_BY_CATEGORY_PATH = "/insights/spending-by-category";
const MONTHLY_TREND_PATH = "/insights/monthly-trend";
const RECOMMENDATIONS_PATH = "/insights/spending";

export function getSpendingByCategory(
  params?: SpendingByCategoryParams,
  options?: ApiRequestOptions
): Promise<SpendingByCategoryResponse> {
  return apiClient.get<SpendingByCategoryResponse>(
    SPENDING_BY_CATEGORY_PATH,
    params,
    options
  );
}

export function getMonthlyTrend(
  params?: MonthlyTrendParams,
  options?: ApiRequestOptions
): Promise<MonthlyTrendResponse> {
  return apiClient.get<MonthlyTrendResponse>(MONTHLY_TREND_PATH, params, options);
}

export function getRecommendations(
  params?: RecommendationsParams,
  options?: ApiRequestOptions
): Promise<RecommendationsResponse> {
  return apiClient.get<RecommendationsResponse>(
    RECOMMENDATIONS_PATH,
    params,
    options
  );
}
