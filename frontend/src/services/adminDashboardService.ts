import { apiClient } from "@/lib/apiClient";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "user";
  preferredLanguage: "en" | "hi" | "gu";
  status: "active" | "suspended";
  lastLoginAt?: string;
}

export interface DashboardStats {
  totalServices: number;
  publishedServices: number;
  draftServices: number;
  archivedServices: number;
  totalSchemes: number;
  publishedSchemes: number;
  draftSchemes: number;
  totalCategories: number;
  totalRegisteredUsers: number;
  totalAdmins: number;
  totalFeedback: number;
  openFeedback: number;
  pendingSourceVerifications: number;
  verifiedSources: number;
  totalGuides: number;
  publishedGuides: number;
}

export interface ContentOverview {
  totalServices: number;
  totalSchemes: number;
  publishedContent: number;
  draftContent: number;
  archivedContent: number;
}

export interface MonthlyGrowthPoint {
  month: string;
  services: number;
  schemes: number;
  users: number;
}

export interface CategoryDistributionItem {
  categoryId: string;
  slug: string;
  name: string;
  count: number;
}

export interface StateDistributionItem {
  state: string;
  count: number;
}

export interface VerificationStatusBreakdown {
  verified: number;
  pending: number;
  unverified: number;
  needs_review: number;
  total: number;
}

export interface AdminActivityLog {
  _id: string;
  admin?: { _id: string; name: string; email: string; role: string } | null;
  action: string;
  entityType: string;
  entityId?: string;
  description: string;
  timestamp: string;
}

export interface RecentContentResponse {
  recentServices: {
    _id: string;
    title: { en: string; hi?: string; gu?: string };
    slug: string;
    state: string;
    status: string;
    verificationStatus: string;
    createdAt: string;
  }[];
  recentSchemes: {
    _id: string;
    name: { en: string; hi?: string; gu?: string };
    slug: string;
    state: string;
    status: string;
    verificationStatus: string;
    createdAt: string;
  }[];
  latestFeedback: {
    _id: string;
    name: string;
    subject: string;
    status: string;
    createdAt: string;
  }[];
  pendingSources: {
    _id: string;
    title: string;
    url: string;
    state: string;
    verificationStatus: string;
    createdAt: string;
  }[];
}

export const adminDashboardService = {
  async login(email: string, password: string) {
    const res = await apiClient.post<
      ApiResponse<{ user: AdminUser; token: string }>
    >("/auth/admin/login", { email, password });
    return res.data.data;
  },

  async getMe() {
    const res = await apiClient.get<ApiResponse<AdminUser>>("/auth/admin/me");
    return res.data.data;
  },

  async logout() {
    await apiClient.post("/auth/admin/logout");
  },

  async getStats() {
    const res = await apiClient.get<ApiResponse<DashboardStats>>(
      "/admin/dashboard/stats"
    );
    return res.data.data;
  },

  async getContentOverview() {
    const res = await apiClient.get<ApiResponse<ContentOverview>>(
      "/admin/dashboard/content-overview"
    );
    return res.data.data;
  },

  async getMonthlyGrowth() {
    const res = await apiClient.get<ApiResponse<MonthlyGrowthPoint[]>>(
      "/admin/dashboard/monthly-growth"
    );
    return res.data.data;
  },

  async getCategoryDistribution() {
    const res = await apiClient.get<ApiResponse<CategoryDistributionItem[]>>(
      "/admin/dashboard/category-distribution"
    );
    return res.data.data;
  },

  async getStateDistribution() {
    const res = await apiClient.get<ApiResponse<StateDistributionItem[]>>(
      "/admin/dashboard/state-distribution"
    );
    return res.data.data;
  },

  async getVerificationStatus() {
    const res = await apiClient.get<ApiResponse<VerificationStatusBreakdown>>(
      "/admin/dashboard/verification-status"
    );
    return res.data.data;
  },

  async getRecentActivity(limit = 15) {
    const res = await apiClient.get<ApiResponse<AdminActivityLog[]>>(
      "/admin/dashboard/recent-activity",
      { params: { limit } }
    );
    return res.data.data;
  },

  async getRecentContent(limit = 5) {
    const res = await apiClient.get<ApiResponse<RecentContentResponse>>(
      "/admin/dashboard/recent-content",
      { params: { limit } }
    );
    return res.data.data;
  },
};
