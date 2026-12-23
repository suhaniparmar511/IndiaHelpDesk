import { apiClient } from "@/lib/apiClient";

export type CmsLang = "en" | "hi" | "gu" | "mr";
export type ContentStatus = "draft" | "published" | "archived";
export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "needs_review";

export interface LocalizedText {
  en: string;
  hi: string;
  gu: string;
  mr?: string;
}

export interface LocalizedList {
  en: string[];
  hi: string[];
  gu: string[];
  mr?: string[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: PaginationMeta;
}

export interface CategoryRecord {
  id: string;
  name: LocalizedText;
  slug: string;
  description: LocalizedText;
  icon: string;
  image?: string;
  displayOrder: number;
  status: ContentStatus;
  serviceCount?: number;
  schemeCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryPayload {
  name: LocalizedText;
  slug: string;
  description?: LocalizedText;
  icon?: string;
  image?: string;
  displayOrder?: number;
  status?: ContentStatus;
}

export interface ServiceRecord {
  id: string;
  title: LocalizedText;
  slug: string;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: CategoryRecord | string;
  department: string;
  state: string;
  serviceType: "central" | "state" | "both";
  eligibility: LocalizedText;
  requiredDocuments: LocalizedList;
  applicationSteps: LocalizedList;
  fees: LocalizedText;
  processingTime: LocalizedText;
  whoCanApply?: LocalizedList;
  trackingGuide?: LocalizedText;
  faqs?: unknown[];
  trackingUrl?: string;
  officialApplicationUrl: string;
  officialWebsite: string;
  tags: string[];
  keywords: string[];
  aliases: string[];
  featured: boolean;
  status: ContentStatus;
  verificationStatus: VerificationStatus;
  lastVerifiedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ServicePayload {
  title: LocalizedText;
  slug: string;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: string;
  department: string;
  state: string;
  serviceType: "central" | "state" | "both";
  eligibility: LocalizedText;
  requiredDocuments: LocalizedList;
  applicationSteps: LocalizedList;
  fees: LocalizedText;
  processingTime: LocalizedText;
  whoCanApply?: LocalizedList;
  trackingGuide?: LocalizedText;
  faqs?: unknown[];
  trackingUrl?: string;
  officialApplicationUrl?: string;
  officialWebsite?: string;
  tags?: string[];
  keywords?: string[];
  aliases?: string[];
  featured?: boolean;
  status?: ContentStatus;
}

export interface SchemeRecord {
  id: string;
  name: LocalizedText;
  slug: string;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: CategoryRecord | string;
  department: string;
  state: string;
  schemeType: "central" | "state" | "both";
  eligibility: LocalizedText;
  benefits: LocalizedText;
  requiredDocuments: LocalizedList;
  applicationProcess: LocalizedList;
  officialApplicationUrl: string;
  officialWebsite: string;
  launchDate?: string | null;
  lastDate?: string | null;
  tags: string[];
  keywords: string[];
  aliases: string[];
  featured: boolean;
  status: ContentStatus;
  verificationStatus: VerificationStatus;
  lastVerifiedAt?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface SchemePayload {
  name: LocalizedText;
  slug: string;
  shortDescription: LocalizedText;
  description: LocalizedText;
  category: string;
  department: string;
  state: string;
  schemeType: "central" | "state" | "both";
  eligibility: LocalizedText;
  benefits: LocalizedText;
  requiredDocuments: LocalizedList;
  applicationProcess: LocalizedList;
  officialApplicationUrl?: string;
  officialWebsite?: string;
  launchDate?: string | null;
  lastDate?: string | null;
  tags?: string[];
  keywords?: string[];
  aliases?: string[];
  featured?: boolean;
  status?: ContentStatus;
}

export type OfficialSourceType =
  | "officialPortal"
  | "departmentWebsite"
  | "applicationPortal"
  | "informationPortal"
  | "central_portal"
  | "state_portal"
  | "gazette"
  | "ministry"
  | "other";

export interface OfficialSourceRecord {
  _id: string;
  title: string;
  url: string;
  domain: string;
  governmentLevel?: "central" | "state" | "local";
  sourceType: OfficialSourceType;
  state: string;
  department?: string;
  sourceCategory?: string;
  status?: "active" | "inactive";
  relatedServices?: Array<string | { _id: string; slug: string; title?: LocalizedText }>;
  relatedSchemes?: Array<string | { _id: string; slug: string; name?: LocalizedText }>;
  verificationStatus: VerificationStatus;
  lastCheckedAt?: string | null;
  lastVerifiedAt?: string | null;
  verifiedBy?: { _id: string; name: string; email: string } | string | null;
  notes?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface OfficialSourcePayload {
  title: string;
  url: string;
  domain?: string;
  governmentLevel?: "central" | "state" | "local";
  sourceType: OfficialSourceType;
  state: string;
  department?: string;
  sourceCategory?: string;
  status?: "active" | "inactive";
  relatedServices?: string[];
  relatedSchemes?: string[];
  notes?: string;
}

export interface GuideFaqItem {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ServiceGuideRecord {
  id: string;
  title: LocalizedText;
  slug: string;
  service: string | { _id: string; slug: string; title?: LocalizedText };
  introduction: LocalizedText;
  applicationSteps: LocalizedList;
  requiredDocuments: LocalizedList;
  importantInstructions: LocalizedList;
  commonMistakes: LocalizedList;
  faqs: GuideFaqItem[];
  guideLanguage: CmsLang | "all";
  status: ContentStatus;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
  };
  createdAt?: string;
  updatedAt?: string;
}

export interface ServiceGuidePayload {
  title: LocalizedText;
  slug: string;
  service: string;
  introduction?: LocalizedText;
  applicationSteps?: LocalizedList;
  requiredDocuments?: LocalizedList;
  importantInstructions?: LocalizedList;
  commonMistakes?: LocalizedList;
  faqs?: GuideFaqItem[];
  language?: CmsLang | "all";
  status?: ContentStatus;
  seo?: {
    metaTitle?: string;
    metaDescription?: string;
  };
}

export interface ListParams {
  page?: number;
  limit?: number;
  q?: string;
  category?: string;
  state?: string;
  status?: string;
  verificationStatus?: string;
  sourceType?: string;
  governmentLevel?: string;
  department?: string;
  service?: string;
  language?: string;
  sort?: string;
}

export const adminCmsService = {
  // Categories
  async listCategories(params: { status?: string } = {}): Promise<CategoryRecord[]> {
    const res = await apiClient.get<ApiEnvelope<CategoryRecord[]>>("/categories", {
      params: { ...params, raw: "true" },
    });
    return res.data.data;
  },
  async createCategory(payload: CategoryPayload): Promise<CategoryRecord> {
    const res = await apiClient.post<ApiEnvelope<CategoryRecord>>("/categories", payload);
    return res.data.data;
  },
  async updateCategory(id: string, payload: Partial<CategoryPayload>): Promise<CategoryRecord> {
    const res = await apiClient.put<ApiEnvelope<CategoryRecord>>(`/categories/${id}`, payload);
    return res.data.data;
  },
  async deleteCategory(id: string): Promise<{ id: string; slug: string }> {
    const res = await apiClient.delete<ApiEnvelope<{ id: string; slug: string }>>(
      `/categories/${id}`
    );
    return res.data.data;
  },

  // Services
  async listServices(params: ListParams = {}) {
    const res = await apiClient.get<ApiEnvelope<ServiceRecord[]>>("/services", {
      params: { ...params, raw: "true" },
    });
    return {
      items: res.data.data,
      pagination: res.data.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },
  async getServiceById(id: string): Promise<ServiceRecord> {
    const res = await apiClient.get<ApiEnvelope<ServiceRecord>>(`/services/id/${id}`, {
      params: { raw: "true" },
    });
    return res.data.data;
  },
  async createService(payload: ServicePayload): Promise<ServiceRecord> {
    const res = await apiClient.post<ApiEnvelope<ServiceRecord>>("/services", payload);
    return res.data.data;
  },
  async updateService(id: string, payload: Partial<ServicePayload>): Promise<ServiceRecord> {
    const res = await apiClient.put<ApiEnvelope<ServiceRecord>>(`/services/${id}`, payload);
    return res.data.data;
  },
  async updateServiceStatus(id: string, status: ContentStatus): Promise<ServiceRecord> {
    const res = await apiClient.patch<ApiEnvelope<ServiceRecord>>(
      `/services/${id}/status`,
      { status }
    );
    return res.data.data;
  },
  async updateServiceVerification(
    id: string,
    verificationStatus: VerificationStatus
  ): Promise<ServiceRecord> {
    const res = await apiClient.patch<ApiEnvelope<ServiceRecord>>(
      `/services/${id}/verification`,
      { verificationStatus }
    );
    return res.data.data;
  },
  async deleteService(id: string): Promise<{ id: string; slug: string }> {
    const res = await apiClient.delete<ApiEnvelope<{ id: string; slug: string }>>(
      `/services/${id}`
    );
    return res.data.data;
  },

  async bulkImportServices(payload: {
    items: Record<string, unknown>[];
    dryRun?: boolean;
  }) {
    const res = await apiClient.post<
      ApiEnvelope<{
        dryRun: boolean;
        totalRows: number;
        validCount?: number;
        createdCount?: number;
        errorCount: number;
        errors: Array<{ row: number; slug: string; error: string }>;
        preview?: Array<{
          slug: string;
          title: string;
          state: string;
          governmentLevel: string;
          status: string;
        }>;
      }>
    >("/admin/services/bulk-import", payload);
    return res.data.data;
  },

  // Schemes
  async listSchemes(params: ListParams = {}) {
    const res = await apiClient.get<ApiEnvelope<SchemeRecord[]>>("/schemes", {
      params: { ...params, raw: "true" },
    });
    return {
      items: res.data.data,
      pagination: res.data.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },
  async getSchemeById(id: string): Promise<SchemeRecord> {
    const res = await apiClient.get<ApiEnvelope<SchemeRecord>>(`/schemes/id/${id}`, {
      params: { raw: "true" },
    });
    return res.data.data;
  },
  async createScheme(payload: SchemePayload): Promise<SchemeRecord> {
    const res = await apiClient.post<ApiEnvelope<SchemeRecord>>("/schemes", payload);
    return res.data.data;
  },
  async updateScheme(id: string, payload: Partial<SchemePayload>): Promise<SchemeRecord> {
    const res = await apiClient.put<ApiEnvelope<SchemeRecord>>(`/schemes/${id}`, payload);
    return res.data.data;
  },
  async updateSchemeStatus(id: string, status: ContentStatus): Promise<SchemeRecord> {
    const res = await apiClient.patch<ApiEnvelope<SchemeRecord>>(
      `/schemes/${id}/status`,
      { status }
    );
    return res.data.data;
  },
  async updateSchemeVerification(
    id: string,
    verificationStatus: VerificationStatus
  ): Promise<SchemeRecord> {
    const res = await apiClient.patch<ApiEnvelope<SchemeRecord>>(
      `/schemes/${id}/verification`,
      { verificationStatus }
    );
    return res.data.data;
  },
  async deleteScheme(id: string): Promise<{ id: string; slug: string }> {
    const res = await apiClient.delete<ApiEnvelope<{ id: string; slug: string }>>(
      `/schemes/${id}`
    );
    return res.data.data;
  },

  // Official Sources
  async listSources(params: ListParams = {}) {
    const res = await apiClient.get<ApiEnvelope<OfficialSourceRecord[]>>("/sources", {
      params,
    });
    return {
      items: res.data.data,
      pagination: res.data.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },
  async createSource(payload: OfficialSourcePayload): Promise<OfficialSourceRecord> {
    const res = await apiClient.post<ApiEnvelope<OfficialSourceRecord>>("/sources", payload);
    return res.data.data;
  },
  async updateSource(
    id: string,
    payload: Partial<OfficialSourcePayload>
  ): Promise<OfficialSourceRecord> {
    const res = await apiClient.put<ApiEnvelope<OfficialSourceRecord>>(
      `/sources/${id}`,
      payload
    );
    return res.data.data;
  },
  async updateSourceVerification(
    id: string,
    payload: { verificationStatus: VerificationStatus; notes?: string }
  ): Promise<OfficialSourceRecord> {
    const res = await apiClient.patch<ApiEnvelope<OfficialSourceRecord>>(
      `/sources/${id}/verification`,
      payload
    );
    return res.data.data;
  },
  async deleteSource(id: string): Promise<{ id: string; title: string }> {
    const res = await apiClient.delete<ApiEnvelope<{ id: string; title: string }>>(
      `/sources/${id}`
    );
    return res.data.data;
  },

  // Service Guides
  async listGuides(params: ListParams = {}) {
    const res = await apiClient.get<ApiEnvelope<ServiceGuideRecord[]>>("/guides", {
      params: { ...params, raw: "true" },
    });
    return {
      items: res.data.data,
      pagination: res.data.pagination ?? { page: 1, limit: 10, total: 0, totalPages: 0 },
    };
  },
  async getGuideById(id: string): Promise<ServiceGuideRecord> {
    const res = await apiClient.get<ApiEnvelope<ServiceGuideRecord>>(`/guides/id/${id}`, {
      params: { raw: "true" },
    });
    return res.data.data;
  },
  async createGuide(payload: ServiceGuidePayload): Promise<ServiceGuideRecord> {
    const res = await apiClient.post<ApiEnvelope<ServiceGuideRecord>>("/guides", payload);
    return res.data.data;
  },
  async updateGuide(
    id: string,
    payload: Partial<ServiceGuidePayload>
  ): Promise<ServiceGuideRecord> {
    const res = await apiClient.put<ApiEnvelope<ServiceGuideRecord>>(
      `/guides/${id}`,
      payload
    );
    return res.data.data;
  },
  async deleteGuide(id: string): Promise<{ id: string; slug: string }> {
    const res = await apiClient.delete<ApiEnvelope<{ id: string; slug: string }>>(
      `/guides/${id}`
    );
    return res.data.data;
  },
};
