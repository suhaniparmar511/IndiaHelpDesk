import type { Metadata } from "next";
import { LegalContentClient } from "@/components/common/LegalContentClient";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How IndiaHelpDesk handles user preferences, search queries, and privacy.",
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <LegalContentClient type="privacy" />
    </main>
  );
}
