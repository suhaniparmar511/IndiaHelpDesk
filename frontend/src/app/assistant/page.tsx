import { Suspense } from "react";
import type { Metadata } from "next";
import { AssistantWorkspaceClient } from "@/components/assistant/AssistantWorkspaceClient";

export const metadata: Metadata = {
  title: "AI Government Service Assistant",
  description:
    "Ask questions about Indian government services, required documents, and schemes in English, Hindi, or Gujarati.",
};

export default function AssistantPage() {
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">
            Loading assistant workspace...
          </div>
        }
      >
        <AssistantWorkspaceClient />
      </Suspense>
    </main>
  );
}
