import type { Metadata } from "next";
import { EligibilityWizardClient } from "@/components/eligibility/EligibilityWizardClient";

export const metadata: Metadata = {
  title: "Scheme Eligibility Checker",
  description:
    "Answer a few questions to discover relevant central and state government schemes and review their official eligibility criteria.",
};

export default function EligibilityPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <EligibilityWizardClient />
    </main>
  );
}
