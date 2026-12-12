"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { LANGUAGE_OPTIONS, useLanguage } from "@/contexts/LanguageContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import type { LanguageCode } from "@/types";

function UserRegisterContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTarget = searchParams.get("redirect") || "/profile";

  const { showToast } = useToast();
  const { language } = useLanguage();
  const { register, isAuthenticated } = useUserAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [preferredLanguage, setPreferredLanguage] =
    useState<LanguageCode>(language);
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

    if (name.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim()) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        preferredLanguage,
      });
      showToast("Account created successfully.", "success");
      router.replace(redirectTarget);
    } catch (err) {
      let msg = "Unable to create account. Please verify your details.";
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

  const loginHref =
    redirectTarget && redirectTarget !== "/profile"
      ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
      : "/login";

  return (
    <main className="mx-auto flex min-h-[75vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="mb-6 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#643143] text-white">
          <UserPlus className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-heading text-2xl font-bold text-[#292329]">
          Create Citizen Account
        </h1>
        <p className="mt-1 text-sm text-[#766B71]">
          Optional registration to save government services, schemes, and your
          preferred language.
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
            label="Full Name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Aarav Patel"
            required
          />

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
              htmlFor="user-register-password"
              className="text-sm font-medium text-[#292329]"
            >
              Password (min 8 characters)
            </label>
            <div className="relative">
              <input
                id="user-register-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                minLength={8}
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

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="preferred-language"
              className="text-sm font-medium text-[#292329]"
            >
              Preferred Language
            </label>
            <select
              id="preferred-language"
              value={preferredLanguage}
              onChange={(e) =>
                setPreferredLanguage(e.target.value as LanguageCode)
              }
              className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3.5 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
            >
              {LANGUAGE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label} ({opt.nativeLabel})
                </option>
              ))}
            </select>
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            <UserPlus className="h-4 w-4" />
            {isSubmitting ? "Creating account..." : "Create Account"}
          </Button>

          <p className="pt-2 text-center text-xs text-[#766B71]">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-[#643143] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </Card>
    </main>
  );
}

export default function UserRegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16 text-center text-sm text-[#766B71]">
          Loading registration page...
        </div>
      }
    >
      <UserRegisterContent />
    </Suspense>
  );
}
