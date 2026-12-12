import type { Metadata } from "next";
import { AboutContentClient } from "@/components/common/AboutContentClient";

export const metadata: Metadata = {
  title: "About IndiaHelpDesk",
  description:
    "Learn about IndiaHelpDesk's mission, how the platform works, and our official source verification policy.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <AboutContentClient />
    </main>
  );
}
