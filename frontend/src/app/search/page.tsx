import { Suspense } from "react";
import type { Metadata } from "next";
import { SearchResultsClient } from "@/components/search/SearchResultsClient";

export const metadata: Metadata = {
  title: "Search Government Services",
  description:
    "Search Indian government services, certificates, and welfare schemes across central and state portals.",
};

export default function SearchPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">Loading search...</div>
        }
      >
        <SearchResultsClient />
      </Suspense>
    </main>
  );
}
