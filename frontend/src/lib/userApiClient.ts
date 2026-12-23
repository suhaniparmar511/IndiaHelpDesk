import axios from "axios";

const apiBaseUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const USER_TOKEN_KEY = "ihd_user_token";

export function getStoredUserToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return (
      window.localStorage.getItem(USER_TOKEN_KEY) ||
      window.sessionStorage.getItem(USER_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function setStoredUserToken(token: string, rememberMe = true): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_TOKEN_KEY);
    window.sessionStorage.removeItem(USER_TOKEN_KEY);
    if (rememberMe) {
      window.localStorage.setItem(USER_TOKEN_KEY, token);
    } else {
      window.sessionStorage.setItem(USER_TOKEN_KEY, token);
    }
  } catch {
    // ignore storage errors
  }
}

export function clearStoredUserToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(USER_TOKEN_KEY);
    window.sessionStorage.removeItem(USER_TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export const userApiClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

userApiClient.interceptors.request.use((config) => {
  const token = getStoredUserToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    delete config.headers["Content-Type"];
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
      clearStoredUserToken();
    }
    return Promise.reject(error);
  }
);
