import { Suspense } from "react";
import type { Metadata } from "next";
import { SchemeDetailClient } from "@/components/schemes/SchemeDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, " ")} – Eligibility & Official Link`,
    alternates: {
      canonical: `/schemes/${slug}`,
    },
  };
}

async function SchemeDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <SchemeDetailClient slug={slug} />;
}

export default function SchemeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">
            Loading scheme details...
          </div>
        }
      >
        <SchemeDetailLoader params={params} />
      </Suspense>
    </main>
  );
}
