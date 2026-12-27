"use client";

import { Building2, CalendarCheck, Landmark, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/common/Badge";
import { BookmarkButton } from "@/components/common/BookmarkButton";
import { useLanguage } from "@/contexts/LanguageContext";
import type { ServiceItem } from "@/types";

interface ServiceDetailHeaderProps {
  service: ServiceItem;
}

export function ServiceDetailHeader({ service }: ServiceDetailHeaderProps) {
  const { t } = useLanguage();
  const isVerified = service.verificationStatus === "Verified Reference";
  const levelLabel = (service.governmentLevel || service.level || "central")
    .toString()
    .replace(/^\w/, (c) => c.toUpperCase());

  return (
    <div className="overflow-hidden rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
      <div className="h-1.5 w-full bg-[#643143]" aria-hidden="true" />
      <div className="p-6 sm:p-8">
        {/* Top Metadata Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {service.categoryName && (
              <Badge variant="burgundy">{service.categoryName}</Badge>
            )}
            <Badge variant="neutral">
              {levelLabel} · {service.state}
            </Badge>
            {isVerified ? (
              <Badge variant="success">
                <ShieldCheck className="h-3 w-3" />
                {t("serviceDetail.verifiedReference")}
              </Badge>
            ) : (
              <Badge variant="neutral">
                {t("serviceDetail.pendingReview")}
              </Badge>
            )}
          </div>
          <BookmarkButton
            itemType="service"
            itemSlug={service.slug}
            itemTitle={service.title}
          />
        </div>

        {/* Title & Description */}
        <h1 className="mt-4 font-heading text-3xl font-bold leading-tight text-[#292329] sm:text-4xl">
          {service.title}
        </h1>
        {service.shortDescription && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[#766B71] sm:text-base">
            {service.shortDescription}
          </p>
        )}

        {/* Divider & Information Row */}
        {(service.department || service.ministry || service.lastVerifiedDate) && (
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#EADFE3] pt-4 text-xs text-[#766B71]">
            {service.department && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                <span>
                  <strong className="text-[#292329]">
                    {t("serviceDetail.department")}
                  </strong>{" "}
                  {service.department}
                </span>
              </span>
            )}
            {service.ministry && (
              <span className="inline-flex items-center gap-1.5">
                <Landmark className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                <span>
                  <strong className="text-[#292329]">
                    {t("serviceDetail.ministryLabel")}
                  </strong>{" "}
                  {service.ministry}
                </span>
              </span>
            )}
            {service.lastVerifiedDate && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarCheck className="h-3.5 w-3.5 shrink-0 text-[#643143]" />
                <span>
                  <strong className="text-[#292329]">
                    {t("serviceDetail.lastVerified")}
                  </strong>{" "}
                  {service.lastVerifiedDate}
                </span>
              </span>
            )}
          </div>
        )}

        {service.translationMissing && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
          >
            {t("serviceDetail.translationPendingNotice")}
          </div>
        )}
      </div>
    </div>
  );
}
