"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { IllustrationSlot } from "@/components/common/IllustrationSlot";
import { useLanguage } from "@/contexts/LanguageContext";

export function AssistantPreviewSection() {
  const { t, tRaw } = useLanguage();
  const sampleQuestions = tRaw<string[]>("home.sampleQuestions") || [];

  return (
    <section className="border-y border-[#EADFE3] bg-[#F8F5F6] py-16">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="lg:col-span-5">
          <IllustrationSlot
            name="ai-assistant"
            title={t("home.assistantIllustrationTitle")}
            caption={t("home.assistantIllustrationCaption")}
            className="bg-white"
          />
        </div>

        <div className="lg:col-span-7">
          <Badge variant="default">
            <Sparkles className="h-3.5 w-3.5" />
            {t("home.assistantBadge")}
          </Badge>
          <h2 className="mt-4 font-heading text-2xl font-bold text-[#292329] sm:text-3xl">
            {t("home.assistantTitle")}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#766B71] sm:text-base">
            {t("home.assistantDesc")}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <Badge variant="neutral">English</Badge>
            <Badge variant="neutral">ગુજરાતી</Badge>
            <Badge variant="neutral">हिन्दी</Badge>
          </div>

          <div className="mt-6 space-y-2">
            {sampleQuestions.map((q) => (
              <Link
                key={q}
                href={`/assistant?q=${encodeURIComponent(q)}`}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#EADFE3] bg-white px-4 py-2.5 text-sm text-[#292329] transition-colors hover:border-[#643143]"
              >
                <span>{q}</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#643143]" />
              </Link>
            ))}
          </div>

          <div className="mt-6">
            <Link href="/assistant">
              <Button size="lg">
                {t("home.tryAssistant")}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
