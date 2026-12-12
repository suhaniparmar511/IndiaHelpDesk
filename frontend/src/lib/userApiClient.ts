import axios from "axios";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const USER_TOKEN_KEY = "ihd_user_token";

export const userApiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

userApiClient.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    try {
      const token = window.localStorage.getItem(USER_TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore storage errors
    }
  }
  return config;
});

userApiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      typeof window !== "undefined" &&
      error?.response?.status === 401 &&
      (error?.config?.url?.includes("/auth/user/me") ||
        error?.config?.url?.includes("/users/profile"))
    ) {
      try {
        window.localStorage.removeItem(USER_TOKEN_KEY);
      } catch {
        // ignore storage errors
      }
    }
    return Promise.reject(error);
  }
);
