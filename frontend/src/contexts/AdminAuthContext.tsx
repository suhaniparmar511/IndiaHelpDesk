"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { ADMIN_TOKEN_KEY } from "@/lib/apiClient";
import {
  adminDashboardService,
  type AdminUser,
} from "@/services/adminDashboardService";

interface AdminAuthContextValue {
  adminUser: AdminUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | undefined>(
  undefined
);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearToken = useCallback(() => {
    try {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    setAdminUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifySession() {
      let token: string | null = null;
      try {
        token = window.localStorage.getItem(ADMIN_TOKEN_KEY);
      } catch {
        token = null;
      }

      if (!token) {
        if (active) {
          setAdminUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const user = await adminDashboardService.getMe();
        if (!active) return;
        if (user.role !== "admin") {
          clearToken();
        } else {
          setAdminUser(user);
        }
      } catch {
        if (active) {
          clearToken();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    verifySession();
    return () => {
      active = false;
    };
  }, [clearToken]);

  const login = useCallback(async (email: string, password: string) => {
    const { user, token } = await adminDashboardService.login(email, password);
    if (user.role !== "admin") {
      throw new Error("Access denied: administrator privileges required.");
    }
    try {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
    } catch {
      // ignore storage errors
    }
    setAdminUser(user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await adminDashboardService.logout();
    } catch {
      // ignore logout network errors
    }
    clearToken();
    router.replace("/admin/login");
  }, [clearToken, router]);

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isLoading,
        isAuthenticated: Boolean(adminUser && adminUser.role === "admin"),
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}
