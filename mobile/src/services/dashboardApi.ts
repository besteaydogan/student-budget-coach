import { apiClient, type ApiRequestOptions } from "./apiClient";
import type {
  DashboardSummary,
  DashboardSummaryParams
} from "../types/api";

const DASHBOARD_SUMMARY_PATH = "/dashboard/summary";

export function getDashboardSummary(
  params?: DashboardSummaryParams,
  options?: ApiRequestOptions
): Promise<DashboardSummary> {
  return apiClient.get<DashboardSummary>(
    DASHBOARD_SUMMARY_PATH,
    params,
    options
  );
}
