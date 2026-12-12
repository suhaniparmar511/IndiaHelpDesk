import type { Metadata } from "next";
import { StatesDirectoryClient } from "@/components/services/StatesDirectoryClient";

export const metadata: Metadata = {
  title: "State-wise Government Services",
  description:
    "Explore Indian state and union territory government portals starting with Gujarat (Digital Gujarat) and expanding nationwide.",
};

export default function StatesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <StatesDirectoryClient />
    </main>
  );
}
