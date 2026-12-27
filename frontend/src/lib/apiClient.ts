import axios from "axios";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const ADMIN_TOKEN_KEY = "ihd_admin_token";

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 25000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore storage errors
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error?.response?.status === 401 &&
      error?.config?.url?.includes("/admin")
    ) {
      try {
        window.localStorage.removeItem(ADMIN_TOKEN_KEY);
      } catch {
        // ignore storage errors
      }
    }
    return Promise.reject(error);
  }
);
