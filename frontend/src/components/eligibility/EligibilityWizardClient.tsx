"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Lock,
  RotateCcw,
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

interface SelectOption {
  value: string;
  label: string;
}

export function EligibilityWizardClient() {
  const { language, t, tRaw } = useLanguage();
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState<EligibilityProfile>(INITIAL_PROFILE);

  const steps = tRaw<string[]>("eligibility.steps") || [];
  const ageOptions = tRaw<SelectOption[]>("eligibility.ageOptions") || [];
  const occOptions = tRaw<SelectOption[]>("eligibility.occOptions") || [];
  const eduOptions = tRaw<SelectOption[]>("eligibility.eduOptions") || [];
  const incomeOptions = tRaw<SelectOption[]>("eligibility.incomeOptions") || [];

  const schemesQuery = usePublicSchemes({ lang: language, limit: 50 });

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

  return (
    <>
      <Breadcrumbs items={[{ label: t("footer.eligibilityChecker") }]} />
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("eligibility.title")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71] sm:text-base">
          {t("eligibility.subtitle")}
        </p>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-2 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] px-4 py-3 text-xs text-[#766B71]">
          <Lock className="h-4 w-4 shrink-0 text-[#643143]" />
          <span>
            <strong className="text-[#292329]">
              {t("eligibility.privacyPrefix")}
            </strong>{" "}
            {t("eligibility.privacyText")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {steps.map((label, idx) => (
            <div
              key={label}
              className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                idx === step
                  ? "border-[#643143] bg-[#643143] text-white"
                  : idx < step
                  ? "border-[#643143]/40 bg-[#F8F5F6] text-[#643143]"
                  : "border-[#EADFE3] bg-white text-[#766B71]"
              }`}
            >
              <span className="block text-[10px] opacity-75">
                {t("eligibility.stepOf", { current: idx + 1, total: steps.length })}
              </span>
              {label}
            </div>
          ))}
        </div>

        <Card className="p-6 sm:p-8">
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("eligibility.step1Title")}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="elig-state"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.stateLabel")}
                  </label>
                  <select
                    id="elig-state"
                    value={profile.state}
                    onChange={(e) => updateField("state", e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="Gujarat">{t("common.gujarat")}</option>
                    <option value="All India">
                      {t("eligibility.otherStateOption")}
                    </option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="elig-age"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.ageLabel")}
                  </label>
                  <select
                    id="elig-age"
                    value={profile.ageGroup}
                    onChange={(e) => updateField("ageGroup", e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="">{t("eligibility.selectAge")}</option>
                    {ageOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("eligibility.step2Title")}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="elig-occ"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.occLabel")}
                  </label>
                  <select
                    id="elig-occ"
                    value={profile.occupation}
                    onChange={(e) => updateField("occupation", e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="">{t("eligibility.selectOcc")}</option>
                    {occOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="elig-edu"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.eduLabel")}
                  </label>
                  <select
                    id="elig-edu"
                    value={profile.educationLevel}
                    onChange={(e) =>
                      updateField("educationLevel", e.target.value)
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="">{t("eligibility.selectEdu")}</option>
                    {eduOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <h2 className="font-heading text-xl font-bold text-[#292329]">
                {t("eligibility.step3Title")}
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="elig-income"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.incomeLabel")}
                  </label>
                  <select
                    id="elig-income"
                    value={profile.incomeRange}
                    onChange={(e) => updateField("incomeRange", e.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="">{t("eligibility.selectIncome")}</option>
                    {incomeOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="elig-benefit"
                    className="block text-sm font-medium text-[#292329]"
                  >
                    {t("eligibility.benefitLabel")}
                  </label>
                  <select
                    id="elig-benefit"
                    value={profile.desiredBenefit}
                    onChange={(e) =>
                      updateField("desiredBenefit", e.target.value)
                    }
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
                  >
                    <option value="">
                      {t("eligibility.allCategoriesOption")}
                    </option>
                    {SCHEME_AUDIENCES.map((aud) => (
                      <option key={aud} value={aud}>
                        {t(`schemes.audiences.${aud}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-heading text-xl font-bold text-[#292329]">
                    {t("eligibility.step4Title")}
                  </h2>
                  <p className="mt-1 text-xs text-[#766B71]">
                    {t("eligibility.step4Sub")}
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setProfile(INITIAL_PROFILE);
                    setStep(0);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t("eligibility.startOver")}
                </Button>
              </div>

              <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#292329]">
                <strong>{t("eligibility.profileSummary")}</strong>{" "}
                {t("eligibility.statePrefix")}{" "}
                {profile.state === "Gujarat"
                  ? t("common.gujarat")
                  : t("common.allIndia")}
                {profile.ageGroup
                  ? ` · ${t("eligibility.agePrefix")} ${profile.ageGroup}`
                  : ""}
                {profile.occupation
                  ? ` · ${t("eligibility.rolePrefix")} ${profile.occupation}`
                  : ""}
                {profile.incomeRange
                  ? ` · ${t("eligibility.incomePrefix")} ${profile.incomeRange}`
                  : ""}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {matchedSchemes.map((scheme) => (
                  <div
                    key={scheme.slug}
                    className="flex flex-col justify-between rounded-xl border border-[#EADFE3] bg-white p-4"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="burgundy">
                          {t(`schemes.audiences.${scheme.audience}`)}
                        </Badge>
                        <Badge variant="neutral">{scheme.state}</Badge>
                      </div>
                      <h3 className="mt-2.5 font-heading text-base font-semibold text-[#292329]">
                        {scheme.title}
                      </h3>
                      <p className="mt-1 text-xs text-[#766B71]">
                        {scheme.eligibilityPreview}
                      </p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-[#EADFE3] pt-3">
                      <Link
                        href={`/schemes/${scheme.slug}`}
                        className="text-xs font-semibold text-[#643143] hover:underline"
                      >
                        {t("eligibility.verifyCriteria")}
                      </Link>
                      <a
                        href={scheme.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#766B71] hover:text-[#643143]"
                      >
                        {t("common.officialPortal")}{" "}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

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
              >
                {t("eligibility.nextStep")}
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
    </>
  );
}
