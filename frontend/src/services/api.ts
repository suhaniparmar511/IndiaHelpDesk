import { apiClient } from "@/lib/apiClient";
import type { ChatMessage, LanguageCode, SchemeItem, ServiceItem } from "@/types";

export const serviceApi = {
  async listServices(params?: {
    q?: string;
    category?: string;
    state?: string;
    language?: LanguageCode;
  }): Promise<ServiceItem[]> {
    const response = await apiClient.get<{ data: ServiceItem[] }>("/services", {
      params,
    });
    return response.data.data;
  },

  async getServiceBySlug(slug: string): Promise<ServiceItem> {
    const response = await apiClient.get<{ data: ServiceItem }>(
      `/services/${slug}`
    );
    return response.data.data;
  },
};

export const schemeApi = {
  async listSchemes(params?: {
    q?: string;
    audience?: string;
    state?: string;
  }): Promise<SchemeItem[]> {
    const response = await apiClient.get<{ data: SchemeItem[] }>("/schemes", {
      params,
    });
    return response.data.data;
  },
};

export const assistantApi = {
  async askQuestion(payload: {
    question: string;
    language: LanguageCode;
  }): Promise<ChatMessage> {
    const response = await apiClient.post<{ data: ChatMessage }>(
      "/assistant/query",
      payload
    );
    return response.data.data;
  },
};
