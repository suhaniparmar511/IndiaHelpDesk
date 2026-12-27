"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ExternalLink,
  IndianRupee,
  MapPin,
  Pencil,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { SCHEME_AUDIENCES } from "@/data/schemes";
import { useLanguage } from "@/contexts/LanguageContext";
import { usePublicSchemes } from "@/hooks/usePublicContent";
import type { EligibilityProfile } from "@/types";

const INITIAL_PROFILE: EligibilityProfile = {
  state: "Gujarat",
  ageGroup: "",
  occupation: "",
  educationLevel: "",
  incomeRange: "",
  desiredBenefit: "",
};

const INDIAN_STATES_AND_UTS = [
  "All India",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

interface SelectOption {
  value: string;
  label: string;
}

export function EligibilityWizardClient() {
  const { language, t, tRaw } = useLanguage();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<EligibilityProfile>(INITIAL_PROFILE);
  const [stateSearch, setStateSearch] = useState("");

  const steps = tRaw<string[]>("eligibility.steps") || [];
  const ageOptions = tRaw<SelectOption[]>("eligibility.ageOptions") || [];
  const occOptions = tRaw<SelectOption[]>("eligibility.occOptions") || [];
  const eduOptions = tRaw<SelectOption[]>("eligibility.eduOptions") || [];
  const incomeOptions = tRaw<SelectOption[]>("eligibility.incomeOptions") || [];

  const schemesQuery = usePublicSchemes({ lang: language, limit: 50 });

  const filteredStates = useMemo(() => {
    const q = stateSearch.trim().toLowerCase();
    if (!q) return INDIAN_STATES_AND_UTS;
    return INDIAN_STATES_AND_UTS.filter((s) => s.toLowerCase().includes(q));
  }, [stateSearch]);

  // All eligibility filtering runs client-side; profile inputs are never sent to any backend server.
  const matchedSchemes = useMemo(() => {
    const schemes = schemesQuery.data?.items ?? [];
    return schemes.filter((scheme) => {
      const stateMatch =
        scheme.state === "All India" || scheme.state === profile.state;
      if (!stateMatch) return false;
      if (
        profile.desiredBenefit &&
        scheme.audience.toLowerCase() !== profile.desiredBenefit.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [schemesQuery.data, profile]);

  const updateField = (key: keyof EligibilityProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const progressPercentage =
    steps.length > 1 ? (step / (steps.length - 1)) * 100 : 0;

  const getStateDisplay = (val: string) => {
    if (val === "Gujarat") return t("common.gujarat");
    if (val === "All India") return t("common.allIndia");
    return val;
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: t("footer.eligibilityChecker") }]} />

      {/* Heading Area */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F8F5F6] text-[#643143] border border-[#EADFE3]">
          <Sparkles className="h-6 w-6" />
        </span>
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#292329]">
            {t("eligibility.title")}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[#766B71] sm:text-base">
            {t("eligibility.subtitle")}
          </p>
        </div>
      </div>

      {/* Verified Privacy Notice Card */}
      <div className="flex items-start gap-3 rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3.5 sm:items-center">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#643143] border border-[#EADFE3]">
          <ShieldCheck className="h-4 w-4" />
        </span>
        <p className="text-xs leading-relaxed text-[#766B71] sm:text-sm">
          <strong className="font-semibold text-[#292329]">
            {t("eligibility.privacyPrefix")}
          </strong>{" "}
          {t("eligibility.privacyText")}
        </p>
      </div>

      {/* Modern 4-Step Horizontal Circular Stepper */}
      <nav
        aria-label={t("eligibility.title")}
        className="rounded-2xl border border-[#EADFE3] bg-white px-3 py-4 shadow-xs sm:px-6"
      >
        <div className="overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <div className="relative flex w-full min-w-0 items-start justify-between gap-1 sm:gap-2">
            {/* Connecting track */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-4 left-10 right-10 h-0.5 bg-[#EADFE3]"
            >
              <div
                className="h-full bg-[#643143] transition-all duration-300 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>

            {steps.map((label, idx) => {
              const isActive = idx === step;
              const isCompleted = idx < step;

              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    if (idx <= step) setStep(idx);
                  }}
                  disabled={idx > step}
                  aria-current={isActive ? "step" : undefined}
                  className={`relative z-10 flex flex-1 flex-col items-center focus:outline-none ${
                    idx <= step ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs transition-all duration-200 ${
                      isActive
                        ? "scale-105 bg-[#643143] font-bold text-white ring-4 ring-[#643143]/15"
                        : isCompleted
                          ? "border-2 border-[#643143] bg-[#F8F5F6] font-semibold text-[#643143]"
                          : "border border-[#EADFE3] bg-[#F8F5F6] font-medium text-[#766B71]"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <span
                    className={`mt-2 text-center text-[11px] leading-tight sm:text-xs ${
                      isActive
                        ? "font-bold text-[#643143]"
                        : isCompleted
                          ? "font-medium text-[#292329]"
                          : "font-medium text-[#766B71]"
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Questionnaire Card */}
      <Card className="rounded-2xl border border-[#EADFE3] bg-white p-6 shadow-xs sm:p-8">
        {/* Step 1: State & Age */}
        {step === 0 && (
          <div className="space-y-7">
            <div>
              <span className="inline-flex rounded-full bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#643143]">
                {t("eligibility.stepOf", { current: 1, total: steps.length })}
              </span>
              <h2 className="mt-2 font-heading text-xl font-bold text-[#292329] sm:text-2xl">
                {t("eligibility.step1Title")}
              </h2>
            </div>

            {/* State / UT searchable dropdown */}
            <div className="space-y-2.5">
              <label
                htmlFor="elig-state"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#292329]"
              >
                <MapPin className="h-4 w-4 text-[#643143]" />
                {t("eligibility.stateLabel")}
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
                <input
                  type="search"
                  value={stateSearch}
                  onChange={(e) => setStateSearch(e.target.value)}
                  placeholder={t("eligibility.stateLabel")}
                  aria-label={t("eligibility.stateLabel")}
                  className="h-10 w-full rounded-lg border border-[#EADFE3] bg-[#F8F5F6]/50 pl-9 pr-3 text-sm text-[#292329] focus:border-[#643143] focus:bg-white focus:outline-none"
                />
              </div>
              <select
                id="elig-state"
                value={profile.state}
                onChange={(e) => updateField("state", e.target.value)}
                className="h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm text-[#292329] focus:border-[#643143] focus:outline-none"
              >
                {filteredStates.map((st) => (
                  <option key={st} value={st}>
                    {st === "Gujarat"
                      ? t("common.gujarat")
                      : st === "All India"
                        ? t("eligibility.otherStateOption")
                        : st}
                  </option>
                ))}
              </select>
            </div>

            {/* Age Group selectable cards */}
            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#292329]">
                {t("eligibility.ageLabel")}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {ageOptions.map((opt) => {
                  const selected = profile.ageGroup === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("ageGroup", opt.value)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? "border-[#643143] bg-[#F8F5F6] text-[#643143] ring-1 ring-[#643143]/20"
                          : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]/50 hover:bg-[#F8F5F6]/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#643143]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Occupation & Education */}
        {step === 1 && (
          <div className="space-y-7">
            <div>
              <span className="inline-flex rounded-full bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#643143]">
                {t("eligibility.stepOf", { current: 2, total: steps.length })}
              </span>
              <h2 className="mt-2 font-heading text-xl font-bold text-[#292329] sm:text-2xl">
                {t("eligibility.step2Title")}
              </h2>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#292329]">
                {t("eligibility.occLabel")}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {occOptions.map((opt) => {
                  const selected = profile.occupation === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("occupation", opt.value)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? "border-[#643143] bg-[#F8F5F6] text-[#643143] ring-1 ring-[#643143]/20"
                          : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]/50 hover:bg-[#F8F5F6]/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#643143]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#292329]">
                {t("eligibility.eduLabel")}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {eduOptions.map((opt) => {
                  const selected = profile.educationLevel === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("educationLevel", opt.value)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? "border-[#643143] bg-[#F8F5F6] text-[#643143] ring-1 ring-[#643143]/20"
                          : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]/50 hover:bg-[#F8F5F6]/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#643143]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Income & Benefit */}
        {step === 2 && (
          <div className="space-y-7">
            <div>
              <span className="inline-flex rounded-full bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#643143]">
                {t("eligibility.stepOf", { current: 3, total: steps.length })}
              </span>
              <h2 className="mt-2 font-heading text-xl font-bold text-[#292329] sm:text-2xl">
                {t("eligibility.step3Title")}
              </h2>
            </div>

            <div className="space-y-2.5">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#292329]">
                <IndianRupee className="h-4 w-4 text-[#643143]" />
                {t("eligibility.incomeLabel")}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {incomeOptions.map((opt) => {
                  const selected = profile.incomeRange === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateField("incomeRange", opt.value)}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all cursor-pointer ${
                        selected
                          ? "border-[#643143] bg-[#F8F5F6] text-[#643143] ring-1 ring-[#643143]/20"
                          : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]/50 hover:bg-[#F8F5F6]/50"
                      }`}
                    >
                      <span>{opt.label}</span>
                      {selected && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#643143]" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm font-semibold text-[#292329]">
                {t("eligibility.benefitLabel")}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => updateField("desiredBenefit", "")}
                  className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    profile.desiredBenefit === ""
                      ? "border-[#643143] bg-[#643143] text-white"
                      : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
                  }`}
                >
                  {t("eligibility.allCategoriesOption")}
                </button>
                {SCHEME_AUDIENCES.map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    onClick={() => updateField("desiredBenefit", aud)}
                    className={`rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      profile.desiredBenefit === aud
                        ? "border-[#643143] bg-[#643143] text-white"
                        : "border-[#EADFE3] bg-white text-[#292329] hover:border-[#643143]"
                    }`}
                  >
                    {t(`schemes.audiences.${aud}`)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review & Results */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <span className="inline-flex rounded-full bg-[#F8F5F6] px-2.5 py-0.5 text-[11px] font-semibold text-[#643143]">
                  {t("eligibility.stepOf", { current: 4, total: steps.length })}
                </span>
                <h2 className="mt-2 font-heading text-xl font-bold text-[#292329] sm:text-2xl">
                  {t("eligibility.step4Title")}
                </h2>
                <p className="mt-1 text-xs text-[#766B71] sm:text-sm">
                  {t("eligibility.step4Sub")}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setProfile(INITIAL_PROFILE);
                  setStateSearch("");
                  setStep(0);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {t("eligibility.startOver")}
              </Button>
            </div>

            {/* Review summary with quick edit links */}
            <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
                {t("eligibility.profileSummary")}
              </p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#643143] cursor-pointer"
                >
                  <div>
                    <span className="block text-[10px] font-medium text-[#766B71]">
                      {steps[0]}
                    </span>
                    <span className="font-semibold text-[#292329]">
                      {getStateDisplay(profile.state)}
                      {profile.ageGroup ? ` · ${profile.ageGroup}` : ""}
                    </span>
                  </div>
                  <Pencil className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                </button>

                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#643143] cursor-pointer"
                >
                  <div>
                    <span className="block text-[10px] font-medium text-[#766B71]">
                      {steps[1]}
                    </span>
                    <span className="font-semibold text-[#292329]">
                      {profile.occupation || "—"}
                      {profile.educationLevel
                        ? ` · ${profile.educationLevel}`
                        : ""}
                    </span>
                  </div>
                  <Pencil className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                </button>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-left text-xs transition-colors hover:border-[#643143] cursor-pointer"
                >
                  <div>
                    <span className="block text-[10px] font-medium text-[#766B71]">
                      {steps[2]}
                    </span>
                    <span className="font-semibold text-[#292329]">
                      {profile.incomeRange || "—"}
                      {profile.desiredBenefit
                        ? ` · ${t(`schemes.audiences.${profile.desiredBenefit}`)}`
                        : ""}
                    </span>
                  </div>
                  <Pencil className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                </button>
              </div>
            </div>

            {schemesQuery.isLoading ? (
              <div className="grid gap-4 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-44 animate-pulse rounded-xl border border-[#EADFE3] bg-[#F8F5F6]"
                  />
                ))}
              </div>
            ) : matchedSchemes.length === 0 ? (
              <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-8 text-center">
                <h3 className="font-heading text-base font-semibold text-[#292329]">
                  {t("eligibility.noMatchesTitle")}
                </h3>
                <p className="mt-1.5 text-xs text-[#766B71]">
                  {t("eligibility.noMatchesDesc")}
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {matchedSchemes.map((scheme) => (
                  <div
                    key={scheme.slug}
                    className="flex h-full flex-col justify-between rounded-2xl border border-[#EADFE3] bg-white p-5 transition-all hover:border-[#643143]/40 hover:shadow-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="burgundy">
                          {t(`schemes.audiences.${scheme.audience}`)}
                        </Badge>
                        <Badge variant="neutral">
                          {scheme.level === "central"
                            ? t("schemes.centralLabel")
                            : t("schemes.stateLabel")}{" "}
                          · {scheme.state}
                        </Badge>
                        <Badge variant="success">
                          {t("eligibility.potentialMatch")}
                        </Badge>
                      </div>
                      <h3 className="mt-3 font-heading text-base font-bold text-[#292329]">
                        {scheme.title}
                      </h3>
                      {scheme.ministry && (
                        <p className="mt-1 flex items-center gap-1 text-[11px] text-[#766B71]">
                          <Building2 className="h-3 w-3 shrink-0 text-[#643143]" />
                          <span className="line-clamp-1">{scheme.ministry}</span>
                        </p>
                      )}
                      <p className="mt-2.5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3 text-xs leading-relaxed text-[#292329]">
                        {scheme.eligibilityPreview}
                      </p>
                    </div>
                    <div className="mt-4 flex flex-col gap-2.5 border-t border-[#EADFE3] pt-3.5">
                      <Link
                        href={`/schemes/${scheme.slug}`}
                        className="inline-flex h-9 w-full items-center justify-center rounded-lg bg-[#643143] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#643546] active:bg-[#522837]"
                      >
                        {t("eligibility.verifyCriteria")}
                      </Link>
                      {scheme.officialUrl && (
                        <a
                          href={scheme.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1 text-xs font-medium text-[#766B71] hover:text-[#643143]"
                        >
                          {t("common.officialPortal")}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation Controls */}
        <div className="mt-8 flex items-center justify-between border-t border-[#EADFE3] pt-5">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
          >
            <ArrowLeft className="h-4 w-4" />
            {t("common.previous")}
          </Button>
          {step < steps.length - 1 ? (
            <Button
              onClick={() => setStep((s) => Math.min(steps.length - 1, s + 1))}
              className="bg-[#643143] text-white hover:bg-[#643546] active:bg-[#522837]"
            >
              {step === steps.length - 2
                ? t("eligibility.findMatching")
                : t("eligibility.nextStep")}
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Link href="/schemes">
              <Button variant="secondary">
                <CheckCircle2 className="h-4 w-4" />
                {t("eligibility.browseAllSchemes")}
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </div>
  );
}
