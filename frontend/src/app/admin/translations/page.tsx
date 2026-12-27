"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Globe, Languages } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useAdminServices, useAdminSchemes, useAdminCategories } from "@/hooks/useAdminCms";

const LANGUAGES = [
  {
    code: "en" as const,
    name: "English",
    nativeName: "English",
    role: "Primary Base Language",
    script: "Latin (Inter)",
  },
  {
    code: "hi" as const,
    name: "Hindi",
    nativeName: "हिन्दी",
    role: "Supported Regional Language",
    script: "Devanagari (Noto Sans Devanagari)",
  },
  {
    code: "gu" as const,
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    role: "Supported Regional Language",
    script: "Gujarati (Noto Sans Gujarati)",
  },
  {
    code: "mr" as const,
    name: "Marathi",
    nativeName: "मराठी",
    role: "Supported Regional Language",
    script: "Devanagari (Noto Sans Devanagari)",
  },
];

export default function AdminTranslationsPage() {
  const servicesQuery = useAdminServices({ page: 1, limit: 100 });
  const schemesQuery = useAdminSchemes({ page: 1, limit: 100 });
  const categoriesQuery = useAdminCategories();

  const services = servicesQuery.data?.items ?? [];
  const schemes = schemesQuery.data?.items ?? [];
  const categories = categoriesQuery.data ?? [];

  const getCoverage = (code: "en" | "hi" | "gu" | "mr") => {
    const svcFilled = services.filter((s) => Boolean(s.title?.[code]?.trim())).length;
    const schFilled = schemes.filter((s) => Boolean(s.name?.[code]?.trim())).length;
    const catFilled = categories.filter((c) => Boolean(c.name?.[code]?.trim())).length;
    const total = services.length + schemes.length + categories.length;
    const filled = svcFilled + schFilled + catFilled;
    const pct = total > 0 ? Math.round((filled / total) * 100) : 0;
    return { svcFilled, schFilled, catFilled, total, filled, pct };
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Translation Management"
        description="Track real multilingual coverage across all four supported languages (EN, HI, GU, MR) for services, schemes, and categories."
        badge={
          <Badge variant="default">
            <Languages className="h-3 w-3" />4 Languages
          </Badge>
        }
        actions={
          <Link href="/admin/services">
            <Button variant="outline" size="sm">
              Edit Services
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {LANGUAGES.map((lang) => {
          const cov = getCoverage(lang.code);
          const isLoading =
            servicesQuery.isLoading ||
            schemesQuery.isLoading ||
            categoriesQuery.isLoading;

          return (
            <Card key={lang.code} className="flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={lang.code === "en" ? "burgundy" : "default"}>
                    {lang.code.toUpperCase()}
                  </Badge>
                  <Globe className="h-4 w-4 text-[#766B71]" />
                </div>

                <h2 className="mt-3 font-heading text-lg font-bold text-[#292329]">
                  {lang.nativeName}
                </h2>
                <p className="text-xs font-medium text-[#643143]">{lang.name}</p>
                <p className="mt-1 text-[11px] text-[#766B71]">{lang.role}</p>
                <p className="mt-0.5 text-[11px] text-[#766B71]/80">{lang.script}</p>
              </div>

              <div className="mt-5 space-y-2 border-t border-[#EADFE3] pt-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#766B71]">Title Coverage</span>
                  <span className="font-bold text-[#292329]">
                    {isLoading ? "—" : `${cov.pct}%`}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#F8F5F6]">
                  <div
                    className="h-full rounded-full bg-[#643143] transition-all"
                    style={{ width: `${isLoading ? 0 : cov.pct}%` }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-1 pt-1 text-[10px] text-[#766B71]">
                  <span>
                    Svc: {isLoading ? "—" : `${cov.svcFilled}/${services.length}`}
                  </span>
                  <span>
                    Sch: {isLoading ? "—" : `${cov.schFilled}/${schemes.length}`}
                  </span>
                  <span>
                    Cat: {isLoading ? "—" : `${cov.catFilled}/${categories.length}`}
                  </span>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="p-6">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F5EDEF] text-[#643143]">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </span>
          <div className="space-y-1 text-sm">
            <h2 className="font-heading font-semibold text-[#292329]">
              How to update translations
            </h2>
            <p className="text-xs leading-relaxed text-[#766B71]">
              Each service, scheme, category, and guide editor includes dedicated{" "}
              <strong className="text-[#292329]">EN / हिन्दी / ગુજરાતી / मराठी</strong>{" "}
              language tabs. Required fields show completion indicators directly inside the tabs.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href="/admin/services">
                <Button variant="outline" size="sm">
                  Manage Services
                </Button>
              </Link>
              <Link href="/admin/schemes">
                <Button variant="outline" size="sm">
                  Manage Schemes
                </Button>
              </Link>
              <Link href="/admin/categories">
                <Button variant="outline" size="sm">
                  Manage Categories
                </Button>
              </Link>
              <Link href="/admin/guides">
                <Button variant="outline" size="sm">
                  Manage Guides
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
