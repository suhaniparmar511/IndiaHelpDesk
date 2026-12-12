import axios from "axios";
import type {
  LanguageCode,
  SchemeAudience,
  SchemeItem,
  ServiceCategory,
  ServiceItem,
} from "@/types";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const publicClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface PublicCategoryDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  displayOrder?: number;
  serviceCount?: number;
  schemeCount?: number;
}

export interface PublicServiceDto {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: PublicCategoryDto | string;
  department: string;
  state: string;
  serviceType: "central" | "state" | "both";
  eligibility: string;
  whoCanApply?: string[];
  requiredDocuments: string[];
  optionalDocuments?: string[];
  applicationSteps: string[];
  fees: string;
  processingTime: string;
  trackingGuide?: string;
  faqs?: Array<{ question: string; answer: string }>;
  officialPortalName?: string;
  officialApplicationUrl: string;
  officialWebsite: string;
  verificationStatus: string;
  lastVerifiedAt?: string;
  updatedAt?: string;
}

export interface PublicSchemeDto {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: PublicCategoryDto | string;
  department: string;
  state: string;
  schemeType: "central" | "state" | "joint" | "both";
  audience?: string;
  eligibility: string;
  benefits: string;
  financialAssistance?: string;
  importantDates?: string;
  requiredDocuments: string[];
  applicationProcess: string[];
  officialPortalName?: string;
  officialApplicationUrl: string;
  officialWebsite: string;
  verificationStatus: string;
  lastVerifiedAt?: string;
  updatedAt?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function mapCategoryDto(dto: PublicCategoryDto): ServiceCategory {
  return {
    slug: dto.slug,
    name: dto.name,
    description: dto.description || "",
    iconName: dto.icon || "Folder",
    serviceCountLabel:
      typeof dto.serviceCount === "number"
        ? `${dto.serviceCount} services`
        : "Government services",
  };
}

export function mapServiceDto(dto: PublicServiceDto): ServiceItem {
  const cat =
    dto.category && typeof dto.category === "object" ? dto.category : null;
  const steps = (dto.applicationSteps || []).map((line, index) => {
    const colonIdx = line.indexOf(":");
    if (colonIdx > 0 && colonIdx < 80) {
      return {
        stepNumber: index + 1,
        title: line.slice(0, colonIdx).trim(),
        description: line.slice(colonIdx + 1).trim(),
      };
    }
    return {
      stepNumber: index + 1,
      title: `Step ${index + 1}`,
      description: line,
    };
  });

  const eligibilityList = (dto.eligibility || "")
    .split(/;\s*|\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);

  return {
    slug: dto.slug,
    title: dto.title,
    shortDescription: dto.shortDescription || "",
    overview: dto.description || dto.shortDescription || "",
    categorySlug: cat?.slug || "general",
    categoryName: cat?.name || "General",
    level: dto.serviceType === "state" ? "state" : "central",
    state: dto.state || "All India",
    department: dto.department || "",
    languages: ["en", "hi", "gu"],
    whoCanApply:
      dto.whoCanApply && dto.whoCanApply.length > 0
        ? dto.whoCanApply
        : eligibilityList,
    eligibilityConditions: eligibilityList,
    requiredDocuments: dto.requiredDocuments || [],
    optionalDocuments: dto.optionalDocuments || [],
    applicationFees: dto.fees || "Refer to official portal",
    processingTime: dto.processingTime || "Refer to official portal",
    steps,
    trackingGuide:
      dto.trackingGuide ||
      "Track application status on the official government portal using your acknowledgement/reference number.",
    faqs: (dto.faqs || []).map((faq, idx) => ({
      id: `${dto.slug}-faq-${idx + 1}`,
      question: faq.question,
      answer: faq.answer,
    })),
    officialUrl: dto.officialApplicationUrl || dto.officialWebsite || "",
    officialPortalName: dto.officialPortalName || dto.department || "Official Portal",
    lastVerifiedDate: (dto.lastVerifiedAt || dto.updatedAt || "").slice(0, 10),
    verificationStatus:
      dto.verificationStatus === "verified"
        ? "Verified Reference"
        : "Pending Review",
  };
}

const VALID_AUDIENCES: SchemeAudience[] = [
  "Students",
  "Farmers",
  "Women",
  "Senior Citizens",
  "Entrepreneurs",
  "Employment",
  "Health",
  "Housing",
];

export function mapSchemeDto(dto: PublicSchemeDto): SchemeItem {
  const audience = VALID_AUDIENCES.includes(dto.audience as SchemeAudience)
    ? (dto.audience as SchemeAudience)
    : "Students";

  const splitList = (raw: string) =>
    (raw || "")
      .split(/;\s*|\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);

  return {
    slug: dto.slug,
    title: dto.name,
    audience,
    level: dto.schemeType === "state" ? "state" : "central",
    state: dto.state || "All India",
    ministry: dto.department || "",
    shortBenefit: dto.shortDescription || "",
    overview: dto.description || dto.shortDescription || "",
    benefits: splitList(dto.benefits),
    eligibilityPreview: dto.eligibility || dto.shortDescription || "",
    eligibilityCriteria: splitList(dto.eligibility),
    requiredDocuments: dto.requiredDocuments || [],
    applicationProcedure: dto.applicationProcess || [],
    importantDates: dto.importantDates || "Refer to official portal for active dates",
    officialUrl: dto.officialApplicationUrl || dto.officialWebsite || "",
    officialPortalName: dto.officialPortalName || dto.department || "Official Portal",
    lastVerifiedDate: (dto.lastVerifiedAt || dto.updatedAt || "").slice(0, 10),
  };
}

export const publicContentService = {
  async listCategories(lang: LanguageCode = "en"): Promise<ServiceCategory[]> {
    const res = await publicClient.get<ApiEnvelope<PublicCategoryDto[]>>(
      "/categories",
      { params: { lang } }
    );
    return (res.data.data || []).map(mapCategoryDto);
  },

  async listFeaturedServices(lang: LanguageCode = "en"): Promise<ServiceItem[]> {
    const res = await publicClient.get<ApiEnvelope<PublicServiceDto[]>>(
      "/services/featured",
      { params: { lang, limit: 8 } }
    );
    return (res.data.data || []).map(mapServiceDto);
  },

  async listServices(params: {
    lang?: LanguageCode;
    page?: number;
    limit?: number;
    q?: string;
    category?: string;
    state?: string;
    sort?: string;
  }) {
    const res = await publicClient.get<ApiEnvelope<PublicServiceDto[]>>(
      "/services",
      { params }
    );
    return {
      items: (res.data.data || []).map(mapServiceDto),
      pagination: res.data.pagination ?? {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    };
  },

  async getServiceBySlug(
    slug: string,
    lang: LanguageCode = "en"
  ): Promise<ServiceItem | null> {
    try {
      const res = await publicClient.get<ApiEnvelope<PublicServiceDto>>(
        `/services/${encodeURIComponent(slug)}`,
        { params: { lang } }
      );
      return res.data.data ? mapServiceDto(res.data.data) : null;
    } catch {
      return null;
    }
  },

  async listFeaturedSchemes(lang: LanguageCode = "en"): Promise<SchemeItem[]> {
    const res = await publicClient.get<ApiEnvelope<PublicSchemeDto[]>>(
      "/schemes/featured",
      { params: { lang, limit: 8 } }
    );
    return (res.data.data || []).map(mapSchemeDto);
  },

  async listSchemes(params: {
    lang?: LanguageCode;
    page?: number;
    limit?: number;
    q?: string;
    category?: string;
    state?: string;
    audience?: string;
    sort?: string;
  }) {
    const res = await publicClient.get<ApiEnvelope<PublicSchemeDto[]>>(
      "/schemes",
      { params }
    );
    return {
      items: (res.data.data || []).map(mapSchemeDto),
      pagination: res.data.pagination ?? {
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      },
    };
  },

  async getSchemeBySlug(
    slug: string,
    lang: LanguageCode = "en"
  ): Promise<SchemeItem | null> {
    try {
      const res = await publicClient.get<ApiEnvelope<PublicSchemeDto>>(
        `/schemes/${encodeURIComponent(slug)}`,
        { params: { lang } }
      );
      return res.data.data ? mapSchemeDto(res.data.data) : null;
    } catch {
      return null;
    }
  },

  async searchAll(params: { q: string; lang?: LanguageCode }) {
    const res = await publicClient.get<
      ApiEnvelope<{
        services: PublicServiceDto[];
        schemes: PublicSchemeDto[];
        categories: PublicCategoryDto[];
      }>
    >("/search", { params });
    return {
      services: (res.data.data?.services || []).map(mapServiceDto),
      schemes: (res.data.data?.schemes || []).map(mapSchemeDto),
      categories: (res.data.data?.categories || []).map(mapCategoryDto),
    };
  },
};
