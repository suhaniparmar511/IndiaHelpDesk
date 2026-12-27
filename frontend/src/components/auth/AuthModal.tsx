"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  Eye,
  EyeOff,
  Landmark,
  LogIn,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { useAuthModal } from "@/contexts/AuthModalContext";
import { useUserAuth } from "@/contexts/UserAuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/contexts/ToastContext";

export function AuthModal() {
  const { isOpen, mode, closeAuthModal, setMode } = useAuthModal();
  const { login, register } = useUserAuth();
  const { language, t } = useLanguage();
  const { showToast } = useToast();

  const cardRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Shared UI state
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Login form state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Register form state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirmPassword, setShowRegConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleClose = () => {
    setErrorMessage("");
    closeAuthModal();
  };

  const switchMode = (nextMode: "login" | "register") => {
    setErrorMessage("");
    setMode(nextMode);
  };

  // Body scroll lock & focus management
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const firstInput = cardRef.current?.querySelector<HTMLElement>(
        'input:not([type="hidden"]), button[aria-label="Close modal"]'
      );
      firstInput?.focus();
    }, 50);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeAuthModal();
        return;
      }

      if (e.key === "Tab" && cardRef.current) {
        const focusable = Array.from(
          cardRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, closeAuthModal]);

  const extractError = (err: unknown, fallback: string) => {
    if (axios.isAxiosError(err)) {
      return err.response?.data?.message || fallback;
    }
    if (err instanceof Error && err.message) {
      return err.message;
    }
    return fallback;
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMessage("Please enter your email address and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      await login(loginEmail.trim(), loginPassword, rememberMe);
      showToast("Signed in successfully.", "success");
      setLoginPassword("");
      closeAuthModal();
    } catch (err) {
      const msg = extractError(
        err,
        "Unable to sign in. Please check your email and password."
      );
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (regName.trim().length < 2) {
      setErrorMessage("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!regEmail.trim()) {
      setErrorMessage("Please enter a valid email address.");
      return;
    }
    if (regPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMessage("Please accept the Terms & Conditions to continue.");
      return;
    }

    setIsSubmitting(true);
    try {
      await register(
        {
          name: regName.trim(),
          email: regEmail.trim(),
          password: regPassword,
          preferredLanguage: language,
        },
        true
      );
      showToast("Account created successfully.", "success");
      setRegPassword("");
      setRegConfirmPassword("");
      closeAuthModal();
    } catch (err) {
      const msg = extractError(
        err,
        "Unable to create account. Please verify your details."
      );
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="auth-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto bg-[#292329]/50 p-3 backdrop-blur-md sm:items-center sm:p-4"
          role="presentation"
        >
          <motion.div
            ref={cardRef}
            key="auth-modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-[440px] overflow-y-auto rounded-2xl border border-[#EADFE3] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-h-[calc(100dvh-2rem)] sm:p-8"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-lg text-[#766B71] transition-colors hover:bg-[#F8F5F6] hover:text-[#643143] focus-visible:outline-2 focus-visible:outline-[#643143] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {/* IndiaHelpDesk Brand Logo */}
            <div className="mb-5 flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#643143] text-white shadow-xs">
                  <Landmark className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <span className="font-heading text-lg font-bold tracking-tight text-[#292329]">
                  India<span className="text-[#643143]">HelpDesk</span>
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={mode}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="mt-4"
                >
                  <h2
                    id="auth-modal-title"
                    className="font-heading text-2xl font-bold text-[#292329]"
                  >
                    {mode === "login"
                      ? t("authModal.welcomeBack")
                      : t("authModal.createAccountTitle")}
                  </h2>
                  <p className="mt-1 text-sm text-[#766B71]">
                    {mode === "login"
                      ? t("authModal.signInSubtitle")
                      : t("authModal.createAccountSubtitle")}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
              >
                {errorMessage}
              </div>
            )}

            <AnimatePresence mode="wait">
              {mode === "login" ? (
                <motion.div
                  key="login-form-panel"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.16 }}
                >
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <Input
                      label={t("authModal.emailLabel")}
                      type="email"
                      autoComplete="email"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      placeholder={t("authModal.emailPlaceholder")}
                      required
                    />

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="modal-login-password"
                        className="text-sm font-medium text-[#292329]"
                      >
                        {t("authModal.passwordLabel")}
                      </label>
                      <div className="relative">
                        <input
                          id="modal-login-password"
                          type={showLoginPassword ? "text" : "password"}
                          autoComplete="current-password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          placeholder={t("authModal.passwordPlaceholder")}
                          required
                          className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white pl-3.5 pr-11 text-sm text-[#292329] placeholder:text-[#766B71] transition-colors focus:border-[#643143] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowLoginPassword((prev) => !prev)
                          }
                          aria-label={
                            showLoginPassword
                              ? t("authModal.hidePassword")
                              : t("authModal.showPassword")
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
                        >
                          {showLoginPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2 text-xs text-[#292329] cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="h-4 w-4 rounded border-[#EADFE3] accent-[#643143] cursor-pointer"
                        />
                        {t("authModal.rememberMe")}
                      </label>
                    </div>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      <LogIn className="h-4 w-4" />
                      {isSubmitting
                        ? t("authModal.signingIn")
                        : t("authModal.loginBtn")}
                    </Button>
                  </form>

                  <p className="mt-5 text-center text-xs text-[#766B71]">
                    {t("authModal.noAccount")}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-semibold text-[#643143] hover:underline cursor-pointer"
                    >
                      {t("authModal.createAnAccount")}
                    </button>
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="register-form-panel"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.16 }}
                >
                  <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
                    <Input
                      label={t("authModal.fullNameLabel")}
                      type="text"
                      autoComplete="name"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder={t("authModal.fullNamePlaceholder")}
                      required
                    />

                    <Input
                      label={t("authModal.emailLabel")}
                      type="email"
                      autoComplete="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder={t("authModal.emailPlaceholder")}
                      required
                    />

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="modal-register-password"
                        className="text-sm font-medium text-[#292329]"
                      >
                        {t("authModal.passwordLabel")}
                      </label>
                      <div className="relative">
                        <input
                          id="modal-register-password"
                          type={showRegPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          placeholder={t("authModal.newPasswordPlaceholder")}
                          minLength={8}
                          required
                          className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white pl-3.5 pr-11 text-sm text-[#292329] placeholder:text-[#766B71] transition-colors focus:border-[#643143] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          aria-label={
                            showRegPassword
                              ? t("authModal.hidePassword")
                              : t("authModal.showPassword")
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
                        >
                          {showRegPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="modal-register-confirm-password"
                        className="text-sm font-medium text-[#292329]"
                      >
                        {t("authModal.confirmPasswordLabel")}
                      </label>
                      <div className="relative">
                        <input
                          id="modal-register-confirm-password"
                          type={showRegConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={regConfirmPassword}
                          onChange={(e) =>
                            setRegConfirmPassword(e.target.value)
                          }
                          placeholder={t("authModal.confirmPasswordPlaceholder")}
                          minLength={8}
                          required
                          className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white pl-3.5 pr-11 text-sm text-[#292329] placeholder:text-[#766B71] transition-colors focus:border-[#643143] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowRegConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showRegConfirmPassword
                              ? t("authModal.hidePassword")
                              : t("authModal.showPassword")
                          }
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#766B71] hover:bg-[#F8F5F6] hover:text-[#643143] cursor-pointer"
                        >
                          {showRegConfirmPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    <label className="flex items-start gap-2 pt-0.5 text-xs text-[#766B71] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 h-4 w-4 rounded border-[#EADFE3] accent-[#643143] cursor-pointer"
                      />
                      <span>
                        {t("authModal.termsPrefix")}{" "}
                        <Link
                          href="/terms"
                          onClick={closeAuthModal}
                          className="font-medium text-[#643143] hover:underline"
                        >
                          {t("authModal.termsLink")}
                        </Link>{" "}
                        {t("authModal.and")}{" "}
                        <Link
                          href="/privacy"
                          onClick={closeAuthModal}
                          className="font-medium text-[#643143] hover:underline"
                        >
                          {t("authModal.privacyLink")}
                        </Link>
                        .
                      </span>
                    </label>

                    <Button
                      type="submit"
                      className="w-full"
                      disabled={isSubmitting}
                    >
                      <UserPlus className="h-4 w-4" />
                      {isSubmitting
                        ? t("authModal.creatingAccount")
                        : t("authModal.createAccountBtn")}
                    </Button>
                  </form>

                  <p className="mt-5 text-center text-xs text-[#766B71]">
                    {t("authModal.alreadyHaveAccount")}{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-semibold text-[#643143] hover:underline cursor-pointer"
                    >
                      {t("authModal.loginBtn")}
                    </button>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
