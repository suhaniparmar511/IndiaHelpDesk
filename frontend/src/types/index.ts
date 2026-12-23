import type { LanguageCode } from "@/constants/languages";
export type { LanguageCode };

export type ServiceLevel = "central" | "state" | "ut" | "district" | "local";

export interface ServiceStep {
  stepNumber: number;
  title: string;
  description: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface ServiceCategory {
  slug: string;
  name: string;
  description: string;
  iconName: string;
  serviceCount?: number;
  serviceCountLabel: string;
  subcategories?: Array<{ slug: string; name: string }>;
}

export interface ServiceItem {
  slug: string;
  title: string;
  shortDescription: string;
  overview: string;
  categorySlug: string;
  categoryName: string;
  level: ServiceLevel;
  governmentLevel?: ServiceLevel;
  state: string;
  unionTerritory?: string;
  district?: string;
  subcategory?: string;
  department: string;
  ministry?: string;
  languages: LanguageCode[];
  whoCanApply: string[];
  eligibilityConditions: string[];
  requiredDocuments: string[];
  optionalDocuments: string[];
  applicationFees: string;
  processingTime: string;
  steps: ServiceStep[];
  trackingGuide: string;
  trackingUrl?: string;
  importantNotes?: string[];
  faqs: FAQItem[];
  officialUrl: string;
  officialPortalName: string;
  verificationStatus: "Verified Reference" | "Pending Review";
  lastVerifiedDate: string;
  isPopular?: boolean;
  translationMissing?: boolean;
}

export type SchemeAudience =
  | "Students"
  | "Farmers"
  | "Women"
  | "Senior Citizens"
  | "Entrepreneurs"
  | "Employment"
  | "Health"
  | "Housing";

export interface SchemeItem {
  slug: string;
  title: string;
  audience: SchemeAudience;
  level: ServiceLevel;
  state: string;
  ministry: string;
  shortBenefit: string;
  overview: string;
  benefits: string[];
  eligibilityPreview: string;
  eligibilityCriteria: string[];
  requiredDocuments: string[];
  applicationProcedure: string[];
  importantDates: string;
  officialUrl: string;
  officialPortalName: string;
  lastVerifiedDate: string;
}

export interface StateInfo {
  slug: string;
  name: string;
  type: "State" | "Union Territory";
  isSupportedNow: boolean;
  portalName: string;
  portalUrl: string;
  popularCategories: string[];
  notes: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: LanguageCode;
  timestamp: string;
  sources?: { label: string; url: string }[];
  relatedServiceSlugs?: string[];
}

export interface EligibilityProfile {
  state: string;
  ageGroup: string;
  occupation: string;
  educationLevel: string;
  incomeRange: string;
  desiredBenefit: string;
}

export interface AdminOfficialSource {
  id: string;
  portalName: string;
  department: string;
  url: string;
  lastVerifiedDate: string;
  status: "Verified" | "Due for Review" | "Flagged";
}

export interface AdminGuideRecord {
  id: string;
  serviceTitle: string;
  language: LanguageCode;
  status: "Published" | "In Review" | "Draft";
  updatedAt: string;
}

export interface AdminFeedbackRecord {
  id: string;
  type: "Correction" | "General Feedback" | "Broken Link";
  target: string;
  message: string;
  status: "Open" | "Reviewed" | "Resolved";
  submittedAt: string;
}

export interface AdminKnowledgeDoc {
  id: string;
  title: string;
  sourceDepartment: string;
  language: LanguageCode;
  processingStatus: "Indexed" | "Queued" | "Pending";
  verified: boolean;
}
