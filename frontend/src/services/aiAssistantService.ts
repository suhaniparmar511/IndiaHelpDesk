import { apiClient } from "@/lib/apiClient";
import { userApiClient } from "@/lib/userApiClient";
import type { LanguageCode } from "@/types";

export interface AiSourceCitation {
  label: string;
  url: string;
  verificationStatus?: string;
  lastVerifiedAt?: string;
  relatedTitle?: string;
}

export interface AiMatchedServiceDto {
  id: string;
  title: string;
  slug: string;
  type: "service" | "scheme";
  confidence: number;
  url: string;
}

export interface AiNavigationDto {
  shouldNavigate: boolean;
  url: string | null;
  title: string | null;
  type: "service" | "scheme" | null;
  confidence: number;
  reason: string;
}

export interface AiMessageDto {
  id: string;
  role: "user" | "assistant";
  content: string;
  language: LanguageCode;
  sources?: AiSourceCitation[];
  relatedServiceSlugs?: string[];
  relatedSchemeSlugs?: string[];
  timestamp: string;
}

export interface AiConversationDto {
  _id: string;
  title: string;
  language: LanguageCode;
  messages: AiMessageDto[];
  updatedAt: string;
  createdAt: string;
}

export interface AiStatsDto {
  indexedServices: number;
  indexedSchemes: number;
  indexedOfficialSources: number;
  pendingRecords: number;
  failedRecords: number;
  lastSyncedAt: string | null;
  totalRequests: number;
  estimatedTokensUsed: number;
}

export interface AiConfigDto {
  enabled: boolean;
  supportedLanguages: LanguageCode[];
  responseLength: "concise" | "standard" | "detailed";
  retrievalLimit: number;
  confidenceThreshold: number;
  suggestedQuestions: string[];
}

export interface AiIndexItemDto {
  _id: string;
  contentType: "service" | "scheme";
  contentId: string;
  slug: string;
  title: { en?: string; hi?: string; gu?: string };
  state: string;
  governmentLevel: string;
  verificationStatus: string;
  syncStatus: "indexed" | "pending" | "failed";
  syncError?: string;
  lastIndexedAt?: string;
  embeddingModel?: string;
}

export interface AiFeedbackDto {
  _id: string;
  subject: string;
  message: string;
  aiFeedbackType?: string;
  status: string;
  createdAt: string;
}

interface Envelope<T> {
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

export const aiAssistantService = {
  async chat(payload: {
    message: string;
    language: LanguageCode;
    conversationId?: string;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
  }) {
    const res = await userApiClient.post<
      Envelope<{
        conversationId: string | null;
        detectedLanguage: LanguageCode;
        intent: string;
        recognizedQuestion?: string;
        matchedService?: AiMatchedServiceDto | null;
        suggestions?: AiMatchedServiceDto[];
        navigation?: AiNavigationDto;
        message: AiMessageDto;
      }>
    >("/ai/chat", payload);
    return res.data.data;
  },

  async listConversations() {
    const res = await userApiClient.get<Envelope<AiConversationDto[]>>(
      "/ai/conversations"
    );
    return res.data.data;
  },

  async getConversation(id: string) {
    const res = await userApiClient.get<Envelope<AiConversationDto>>(
      `/ai/conversations/${id}`
    );
    return res.data.data;
  },

  async deleteConversation(id: string) {
    await userApiClient.delete(`/ai/conversations/${id}`);
  },

  async submitFeedback(payload: {
    type:
      | "helpful"
      | "not_helpful"
      | "incorrect_info"
      | "broken_link"
      | "missing_info";
    comment?: string;
    question?: string;
    answerPreview?: string;
  }) {
    const res = await userApiClient.post<Envelope<AiFeedbackDto>>(
      "/ai/feedback",
      payload
    );
    return res.data.data;
  },

  async transcribeVoice(audioBlob: Blob, language: LanguageCode) {
    const form = new FormData();
    const ext = audioBlob.type.includes("mp4")
      ? "m4a"
      : audioBlob.type.includes("ogg")
      ? "ogg"
      : audioBlob.type.includes("wav")
      ? "wav"
      : "webm";
    form.append("file", audioBlob, `recording.${ext}`);
    form.append("language", language);

    const res = await userApiClient.post<
      Envelope<{
        provider: "cloudflare" | "browser";
        model: string;
        fallback: boolean;
        language: LanguageCode;
        bcp47: string;
        transcript: string;
      }> & { text?: string }
    >("/ai/voice/transcribe", form, {
      timeout: 65000,
    });
    const data = res.data.data;
    if (!data.transcript && res.data.text) {
      data.transcript = res.data.text;
    }
    return data;
  },

  async speakVoice(payload: {
    text: string;
    language: LanguageCode;
    speakingRate?: number;
  }) {
    const res = await userApiClient.post<
      Envelope<{
        provider: "browser";
        fallback: boolean;
        language: LanguageCode;
        bcp47: string;
        speakingRate: number;
        audioContentBase64: string | null;
        mimeType: string | null;
      }>
    >("/ai/voice/speak", payload);
    return res.data.data;
  },

  // Admin AI endpoints
  async getAdminStats() {
    const res = await apiClient.get<Envelope<AiStatsDto>>("/admin/ai/stats");
    return res.data.data;
  },

  async getAdminIndexStatus(params: { page?: number; syncStatus?: string } = {}) {
    const res = await apiClient.get<Envelope<AiIndexItemDto[]>>(
      "/admin/ai/index-status",
      { params }
    );
    return {
      items: res.data.data,
      pagination: res.data.pagination ?? {
        page: 1,
        limit: 20,
        total: 0,
        totalPages: 1,
      },
    };
  },

  async reindex(onlyPending = false) {
    const res = await apiClient.post<
      Envelope<{
        indexed: number;
        failed: number;
        totalPublishedServices: number;
        totalPublishedSchemes: number;
      }>
    >("/admin/ai/reindex", { onlyPending });
    return res.data.data;
  },

  async getAdminConfig() {
    const res = await apiClient.get<Envelope<AiConfigDto>>("/admin/ai/config");
    return res.data.data;
  },

  async updateAdminConfig(payload: Partial<AiConfigDto>) {
    const res = await apiClient.put<Envelope<AiConfigDto>>(
      "/admin/ai/config",
      payload
    );
    return res.data.data;
  },

  async getAdminFeedback() {
    const res = await apiClient.get<Envelope<AiFeedbackDto[]>>(
      "/admin/ai/feedback"
    );
    return res.data.data;
  },
};
