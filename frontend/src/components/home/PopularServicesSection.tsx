"use client";

import Link from "next/link";
import {
  ArrowRight,
  Car,
  CreditCard,
  FileText,
  Fingerprint,
  GraduationCap,
  IdCard,
  Plane,
  Vote,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useFeaturedServices } from "@/hooks/usePublicContent";

const SERVICE_ICONS: Record<string, typeof Fingerprint> = {
  "aadhaar-services": Fingerprint,
  "pan-card": CreditCard,
  "income-certificate": FileText,
  "caste-certificate": IdCard,
  "driving-licence": Car,
  scholarships: GraduationCap,
  "passport-services": Plane,
  "voter-id": Vote,
};

export function PopularServicesSection() {
  const { language, t } = useLanguage();
  const { data: popular = [], isLoading } = useFeaturedServices(language);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#643143]">
            {t("home.popularEyebrow")}
          </span>
          <h2 className="mt-1.5 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
            {t("home.popularTitle")}
          </h2>
        </div>
        <Link
          href="/services"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#643143] hover:text-[#643546]"
        >
          {t("home.viewAllServices")} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-48 animate-pulse p-5">
              <div className="h-10 w-10 rounded-xl bg-[#F8F5F6]" />
            </Card>
          ))
        ) : (
          popular.slice(0, 8).map((service) => {
            const Icon = SERVICE_ICONS[service.slug] || FileText;
            return (
              <Link key={service.slug} href={`/services/${service.slug}`}>
                <Card hover className="flex h-full flex-col justify-between p-5">
                  <div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#EADFE3] bg-[#F8F5F6] text-[#643143]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 font-heading text-base font-semibold text-[#292329]">
                      {service.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#766B71]">
                      {service.shortDescription}
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#643143]">
                    {t("home.exploreGuide")} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </Card>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
