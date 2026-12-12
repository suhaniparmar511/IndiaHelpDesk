"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { USER_TOKEN_KEY } from "@/lib/userApiClient";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  userAuthService,
  type PublicUser,
} from "@/services/userAuthService";
import type { LanguageCode } from "@/types";

interface UserAuthContextValue {
  user: PublicUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<PublicUser>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    preferredLanguage: LanguageCode;
  }) => Promise<PublicUser>;
  logout: () => Promise<void>;
  updateProfile: (payload: {
    name?: string;
    preferredLanguage?: LanguageCode;
  }) => Promise<PublicUser>;
}

const UserAuthContext = createContext<UserAuthContextValue | undefined>(
  undefined
);

export function UserAuthProvider({ children }: { children: ReactNode }) {
  const { setLanguage } = useLanguage();
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    try {
      window.localStorage.removeItem(USER_TOKEN_KEY);
    } catch {
      // ignore storage errors
    }
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    async function verifyUserSession() {
      let token: string | null = null;
      try {
        token = window.localStorage.getItem(USER_TOKEN_KEY);
      } catch {
        token = null;
      }

      if (!token) {
        if (active) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const me = await userAuthService.getMe();
        if (!active) return;
        if (me.role !== "user") {
          clearSession();
        } else {
          setUser(me);
        }
      } catch {
        if (active) {
          clearSession();
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    verifyUserSession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { user: loggedInUser, token } = await userAuthService.login({
        email,
        password,
      });
      try {
        window.localStorage.setItem(USER_TOKEN_KEY, token);
      } catch {
        // ignore storage errors
      }
      setUser(loggedInUser);
      if (loggedInUser.preferredLanguage) {
        setLanguage(loggedInUser.preferredLanguage);
      }
      return loggedInUser;
    },
    [setLanguage]
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      preferredLanguage: LanguageCode;
    }) => {
      const { user: createdUser, token } = await userAuthService.register(payload);
      try {
        window.localStorage.setItem(USER_TOKEN_KEY, token);
      } catch {
        // ignore storage errors
      }
      setUser(createdUser);
      if (createdUser.preferredLanguage) {
        setLanguage(createdUser.preferredLanguage);
      }
      return createdUser;
    },
    [setLanguage]
  );

  const logout = useCallback(async () => {
    try {
      await userAuthService.logout();
    } catch {
      // ignore logout network errors
    }
    clearSession();
  }, [clearSession]);

  const updateProfile = useCallback(
    async (payload: { name?: string; preferredLanguage?: LanguageCode }) => {
      const updated = await userAuthService.updateProfile(payload);
      setUser(updated);
      if (updated.preferredLanguage) {
        setLanguage(updated.preferredLanguage);
      }
      return updated;
    },
    [setLanguage]
  );

  return (
    <UserAuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: Boolean(user && user.role === "user"),
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </UserAuthContext.Provider>
  );
}

export function useUserAuth() {
  const ctx = useContext(UserAuthContext);
  if (!ctx) {
    throw new Error("useUserAuth must be used within UserAuthProvider");
  }
  return ctx;
}
