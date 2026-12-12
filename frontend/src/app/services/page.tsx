import type { Metadata } from "next";
import { ServicesDirectoryClient } from "@/components/services/ServicesDirectoryClient";

export const metadata: Metadata = {
  title: "Explore Government Services",
  description:
    "Browse central and Gujarat state government services with step-by-step guides, document checklists, and verified official links.",
};

export default function ServicesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <ServicesDirectoryClient />
    </main>
  );
}
