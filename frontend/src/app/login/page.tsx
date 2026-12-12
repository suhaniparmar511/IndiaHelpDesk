"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Eye, EyeOff, LogIn, UserCheck } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { useUserAuth } from "@/contexts/UserAuthContext";

function UserLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/profile";

  const { showToast } = useToast();
  const { login, isAuthenticated } = useUserAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace(redirectTarget);
    }
  }, [isAuthenticated, redirectTarget, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email address and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast("Signed in successfully.", "success");
      router.replace(redirectTarget);
    } catch (err) {
      let msg = "Unable to sign in. Please check your email and password.";
      if (axios.isAxiosError(err)) {
        msg = err.response?.data?.message || msg;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setErrorMessage(msg);
      showToast(msg, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const registerHref =
    redirectTarget && redirectTarget !== "/profile"
      ? `/register?redirect=${encodeURIComponent(redirectTarget)}`
      : "/register";

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#643143] text-white">
          <UserCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-[#292329]">
          Sign in to IndiaHelpDesk
        </h1>
        <p className="mt-1 text-sm text-[#766B71]">
          Access your saved bookmarks and preferred language. Guest browsing
          remains available without an account.
        </p>
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              {errorMessage}
            </div>
          )}

          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="user-login-password"
              className="text-sm font-medium text-[#292329]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="user-login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white pl-3.5 pr-11 text-sm text-[#292329] placeholder:text-[#766B71] transition-colors focus:border-[#643143] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <LogIn className="h-4 w-4" />
            {isSubmitting ? "Signing in..." : "Sign In"}
          </Button>

          <p className="pt-2 text-center text-xs text-[#766B71]">
            Don&apos;t have an account?{" "}
            <Link
              href={registerHref}
              className="font-semibold text-[#643143] hover:underline"
            >
              Create a free account
            </Link>
          </p>
        </form>
      </Card>
    </main>
  );
}

export default function UserLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[#766B71]">
          Loading sign-in page...
        </div>
      }
    >
      <UserLoginContent />
    </Suspense>
  );
}
