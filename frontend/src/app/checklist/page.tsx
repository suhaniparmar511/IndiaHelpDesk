import { Suspense } from "react";
import type { Metadata } from "next";
import { ChecklistClient } from "@/components/services/ChecklistClient";

export const metadata: Metadata = {
  title: "Document Checklist",
  description:
    "Interactive, printable document checklist for Indian government services and certificates.",
};

export default function ChecklistPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">
            Loading checklist...
          </div>
        }
      >
        <ChecklistClient />
      </Suspense>
    </main>
  );
}
