import type { Metadata } from "next";
import { LegalContentClient } from "@/components/common/LegalContentClient";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Official disclaimer: IndiaHelpDesk is an independent guidance platform and is not affiliated with the Government of India.",
};

export default function DisclaimerPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <LegalContentClient type="disclaimer" />
    </main>
  );
}
