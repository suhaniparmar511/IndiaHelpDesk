"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, MapPin, Search } from "lucide-react";
import { Breadcrumbs } from "@/components/common/Breadcrumbs";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { STATES } from "@/data/states";
import { getLocalizedState } from "@/data/localizedContent";
import { useLanguage } from "@/contexts/LanguageContext";

export function StatesDirectoryClient() {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = STATES.map((s) => ({
      raw: s,
      localized: getLocalizedState(s, language),
    }));
    if (!q) return list;
    return list.filter(
      ({ raw, localized }) =>
        localized.name.toLowerCase().includes(q) ||
        raw.name.toLowerCase().includes(q) ||
        raw.portalName.toLowerCase().includes(q)
    );
  }, [query, language]);

  return (
    <>
      <Breadcrumbs items={[{ label: t("footer.stateServices") }]} />
      <div className="mb-8 max-w-2xl">
        <h1 className="font-heading text-3xl font-bold text-[#292329]">
          {t("states.title")}
        </h1>
        <p className="mt-2 text-sm text-[#766B71] sm:text-base">
          {t("states.subtitle")}
        </p>
      </div>

      <div className="space-y-6">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#766B71]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("states.searchPlaceholder")}
            aria-label={t("states.searchPlaceholder")}
            className="h-11 w-full rounded-xl border border-[#EADFE3] bg-white pl-10 pr-4 text-sm text-[#292329]"
          />
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ localized: state }) => (
            <Card
              key={state.slug}
              hover
              className="flex flex-col justify-between p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#F8F5F6] text-[#643143]">
                    <MapPin className="h-4 w-4" />
                  </span>
                  {state.isSupportedNow ? (
                    <Badge variant="success">{t("states.activeBadge")}</Badge>
                  ) : (
                    <Badge variant="neutral">{t("states.plannedBadge")}</Badge>
                  )}
                </div>

                <h2 className="mt-4 font-heading text-lg font-bold text-[#292329]">
                  {state.name}
                </h2>
                <p className="mt-1 text-xs text-[#766B71]">{state.notes}</p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {state.popularCategories.map((cat) => (
                    <Badge key={cat} variant="default">
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#EADFE3] pt-4">
                <a
                  href={state.portalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
                >
                  {state.portalName} <ExternalLink className="h-3 w-3" />
                </a>
                {state.isSupportedNow && (
                  <Link
                    href="/services"
                    className="text-xs font-medium text-[#292329] hover:text-[#643143]"
                  >
                    {t("states.guidesLink")}
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
