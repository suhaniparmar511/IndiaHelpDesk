import type { Metadata } from "next";
import { SchemesDirectoryClient } from "@/components/schemes/SchemesDirectoryClient";

export const metadata: Metadata = {
  title: "Government Schemes",
  description:
    "Discover central and state government welfare schemes for students, farmers, women, senior citizens, entrepreneurs, and families.",
};

export default function SchemesPage() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SchemesDirectoryClient />
    </main>
  );
}
