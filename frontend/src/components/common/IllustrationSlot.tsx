"use client";

import { useState } from "react";
import Image from "next/image";
import {
  FileCheck2,
  Landmark,
  Search,
  Sparkles,
  GraduationCap,
  BookOpenCheck,
  ShieldCheck,
  FolderCheck,
} from "lucide-react";

type IllustrationKey =
  | "hero-government"
  | "search-services"
  | "document-checklist"
  | "ai-assistant"
  | "student-scholarship"
  | "application-guide"
  | "government-schemes"
  | "digital-documents";

interface IllustrationSlotProps {
  name: IllustrationKey;
  title: string;
  caption?: string;
  className?: string;
  priority?: boolean;
}

const ICONS: Record<IllustrationKey, typeof Landmark> = {
  "hero-government": Landmark,
  "search-services": Search,
  "document-checklist": FileCheck2,
  "ai-assistant": Sparkles,
  "student-scholarship": GraduationCap,
  "application-guide": BookOpenCheck,
  "government-schemes": ShieldCheck,
  "digital-documents": FolderCheck,
};

export function IllustrationSlot({
  name,
  title,
  caption,
  className = "",
  priority = false,
}: IllustrationSlotProps) {
  const [hasError, setHasError] = useState(false);
  const Icon = ICONS[name] || Landmark;

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={title}
        className={`relative flex aspect-[4/3] flex-col items-center justify-center overflow-hidden rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-6 text-center ${className}`}
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EADFE3] bg-white shadow-xs">
          <Icon className="h-8 w-8 text-[#643143]" strokeWidth={1.6} />
        </div>
        <p className="mt-4 font-heading text-sm font-semibold text-[#292329]">
          {title}
        </p>
        {caption && (
          <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#766B71]">
            {caption}
          </p>
        )}
      </div>
    );
  }

  return (
    <figure
      className={`overflow-hidden rounded-2xl border border-[#EADFE3] bg-[#F8F5F6] p-4 ${className}`}
    >
      <div className="relative aspect-[4/3] w-full">
        <Image
          src={`/illustrations/${name}.svg`}
          alt={title}
          width={480}
          height={360}
          priority={priority}
          onError={() => setHasError(true)}
          className="h-full w-full rounded-xl object-contain"
        />
      </div>
      {caption && (
        <figcaption className="mt-3 text-center text-xs leading-relaxed text-[#766B71]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
