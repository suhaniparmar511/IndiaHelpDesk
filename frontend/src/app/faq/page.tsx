import type { Metadata } from "next";
import { FaqSearchClient } from "@/components/common/FaqSearchClient";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers to common questions about IndiaHelpDesk, official portal links, languages, and state coverage.",
};

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <FaqSearchClient />
    </main>
  );
}
