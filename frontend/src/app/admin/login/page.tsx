"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import axios from "axios";
import { ArrowLeft, Eye, EyeOff, Landmark, Lock, ShieldCheck } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Input } from "@/components/common/Input";
import { Button } from "@/components/common/Button";
import { useToast } from "@/contexts/ToastContext";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { BRAND_SLOGAN } from "@/constants/brand";

export default function AdminLoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { login, isAuthenticated } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      router.replace("/admin");
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Please enter admin email and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast("Signed in to Admin Console.", "success");
      router.replace("/admin");
    } catch (err) {
      let msg = "Failed to sign in. Please verify your credentials.";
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

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F5F6] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#643143] text-white shadow-[0_6px_18px_rgba(100,49,67,0.25)]">
            <Landmark className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-[#292329]">
            IndiaHelpDesk Admin
          </h1>
          <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#643143]">
            {BRAND_SLOGAN}
          </p>
          <p className="mt-2 text-sm text-[#766B71]">
            Sign in with your administrator credentials to manage catalogue content and official sources.
          </p>
        </div>

        <Card className="border-t-4 border-t-[#643143] p-6 sm:p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-[#C64747]"
              >
                {errorMessage}
              </div>
            )}

            <Input
              label="Admin Email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@indiahelpdesk.in"
              required
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password"
                className="text-sm font-medium text-[#292329]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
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
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              <Lock className="h-4 w-4" />
              {isSubmitting ? "Signing In..." : "Sign In to Console"}
            </Button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 border-t border-[#EADFE3] pt-4 text-[11px] text-[#766B71]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#16845B]" />
            <span>Protected by JWT &amp; role-based access control</span>
          </div>
        </Card>

        <p className="text-center text-xs text-[#766B71]">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#643143] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to public website
          </Link>
        </p>
      </div>
    </div>
  );
}
