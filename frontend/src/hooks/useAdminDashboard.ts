"use client";

import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { adminDashboardService } from "@/services/adminDashboardService";

export const ADMIN_DASHBOARD_KEYS = {
  all: ["admin", "dashboard"] as const,
  stats: ["admin", "dashboard", "stats"] as const,
  contentOverview: ["admin", "dashboard", "content-overview"] as const,
  monthlyGrowth: ["admin", "dashboard", "monthly-growth"] as const,
  categoryDistribution: ["admin", "dashboard", "category-distribution"] as const,
  stateDistribution: ["admin", "dashboard", "state-distribution"] as const,
  verificationStatus: ["admin", "dashboard", "verification-status"] as const,
  recentActivity: ["admin", "dashboard", "recent-activity"] as const,
  recentContent: ["admin", "dashboard", "recent-content"] as const,
};

const DASHBOARD_QUERY_OPTIONS = {
  staleTime: 30 * 1000,
  refetchInterval: 60 * 1000,
  retry: 1,
};

export function useDashboardStats(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.stats,
    queryFn: adminDashboardService.getStats,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useContentOverview(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.contentOverview,
    queryFn: adminDashboardService.getContentOverview,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useMonthlyGrowth(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.monthlyGrowth,
    queryFn: adminDashboardService.getMonthlyGrowth,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useCategoryDistribution(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.categoryDistribution,
    queryFn: adminDashboardService.getCategoryDistribution,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useStateDistribution(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.stateDistribution,
    queryFn: adminDashboardService.getStateDistribution,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useVerificationStatus(enabled = true) {
  return useQuery({
    queryKey: ADMIN_DASHBOARD_KEYS.verificationStatus,
    queryFn: adminDashboardService.getVerificationStatus,
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useRecentActivity(enabled = true, limit = 12) {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_KEYS.recentActivity, limit],
    queryFn: () => adminDashboardService.getRecentActivity(limit),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useRecentContent(enabled = true, limit = 5) {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_KEYS.recentContent, limit],
    queryFn: () => adminDashboardService.getRecentContent(limit),
    enabled,
    ...DASHBOARD_QUERY_OPTIONS,
  });
}

export function useRefreshAdminDashboard() {
  const queryClient = useQueryClient();

  return useCallback(async () => {
    await queryClient.invalidateQueries({
      queryKey: ADMIN_DASHBOARD_KEYS.all,
    });
  }, [queryClient]);
}
