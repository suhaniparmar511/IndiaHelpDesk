import type { Metadata } from "next";
import { LegalContentClient } from "@/components/common/LegalContentClient";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms of use for the IndiaHelpDesk citizen guidance platform.",
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <LegalContentClient type="terms" />
    </main>
  );
}
