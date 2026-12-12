import type { Metadata } from "next";
import { ContactFormClient } from "@/components/common/ContactFormClient";

export const metadata: Metadata = {
  title: "Contact & Feedback",
  description:
    "Contact IndiaHelpDesk, share feedback, or report outdated government service information.",
};

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <ContactFormClient />
    </main>
  );
}
