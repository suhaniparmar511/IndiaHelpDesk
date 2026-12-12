"use client";

import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { Button } from "@/components/common/Button";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <main className="mx-auto flex max-w-3xl flex-col items-center px-4 py-16 text-center sm:px-6">
      <IllustrationSlot
        name="search-services"
        title={t("notFound.illustrationTitle")}
        caption={t("notFound.illustrationCaption")}
        className="w-full max-w-md"
      />
      <h1 className="mt-8 font-heading text-3xl font-bold text-[#292329]">
        {t("notFound.heading")}
      </h1>
      <p className="mt-2 max-w-md text-sm text-[#766B71]">
        {t("notFound.description")}
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/">
          <Button variant="primary">
            <ArrowLeft className="h-4 w-4" />
            {t("common.backToHome")}
          </Button>
        </Link>
        <Link href="/services">
          <Button variant="outline">
            <Search className="h-4 w-4" />
            {t("nav.services")}
          </Button>
        </Link>
      </div>
    </main>
  );
}
