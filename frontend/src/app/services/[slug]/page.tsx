import { Suspense } from "react";
import type { Metadata } from "next";
import { ServiceDetailClient } from "@/components/services/ServiceDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, " ")} – Guide & Official Link`,
    alternates: {
      canonical: `/services/${slug}`,
    },
  };
}

async function ServiceDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ServiceDetailClient slug={slug} />;
}

export default function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">
            Loading service guide...
          </div>
        }
      >
        <ServiceDetailLoader params={params} />
      </Suspense>
    </main>
  );
}
