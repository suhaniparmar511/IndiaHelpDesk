import { userApiClient } from "@/lib/userApiClient";
import type { LanguageCode } from "@/types";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: "user";
  authProvider?: "local" | "google";
  avatar?: string;
  emailVerified?: boolean;
  preferredLanguage: LanguageCode;
  status: "active" | "suspended";
  lastLoginAt?: string;
  createdAt?: string;
}

export interface BookmarkRecord {
  id: string;
  itemType: "service" | "scheme";
  itemId: string | null;
  itemSlug: string | null;
  itemTitle: string | null;
  item: {
    id?: string;
    slug?: string;
    title?: string;
    name?: string;
    shortDescription?: string;
    state?: string;
  } | null;
  createdAt: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
}

export const userAuthService = {
  async register(payload: {
    name: string;
    email: string;
    password: string;
    preferredLanguage: LanguageCode;
  }) {
    const res = await userApiClient.post<
      ApiEnvelope<{ user: PublicUser; token: string }>
    >("/auth/user/register", payload);
    return res.data.data;
  },

  async login(payload: { email: string; password: string }) {
    const res = await userApiClient.post<
      ApiEnvelope<{ user: PublicUser; token: string }>
    >("/auth/user/login", payload);
    return res.data.data;
  },

  async logout() {
    await userApiClient.post("/auth/user/logout");
  },

  async getMe() {
    const res = await userApiClient.get<ApiEnvelope<PublicUser>>("/auth/user/me");
    return res.data.data;
  },

  async getProfile() {
    const res = await userApiClient.get<ApiEnvelope<PublicUser>>("/users/profile");
    return res.data.data;
  },

  async updateProfile(payload: {
    name?: string;
    preferredLanguage?: LanguageCode;
  }) {
    const res = await userApiClient.put<ApiEnvelope<PublicUser>>(
      "/users/profile",
      payload
    );
    return res.data.data;
  },

  async listBookmarks(lang: LanguageCode = "en") {
    const res = await userApiClient.get<ApiEnvelope<BookmarkRecord[]>>(
      "/bookmarks",
      { params: { lang } }
    );
    return res.data.data;
  },

  async createBookmark(payload: {
    itemType: "service" | "scheme";
    itemId?: string;
    itemSlug?: string;
    itemTitle?: string;
  }) {
    const res = await userApiClient.post<ApiEnvelope<{ _id: string }>>(
      "/bookmarks",
      payload
    );
    return res.data.data;
  },

  async deleteBookmark(id: string) {
    const res = await userApiClient.delete<ApiEnvelope<{ id: string }>>(
      `/bookmarks/${id}`
    );
    return res.data.data;
  },
};
