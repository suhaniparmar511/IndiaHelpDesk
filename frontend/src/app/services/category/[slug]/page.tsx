import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryDetailClient } from "@/components/services/CategoryDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: `${slug.replace(/-/g, " ")} – Government Services`,
  };
}

async function CategoryServiceContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryDetailClient slug={slug} />;
}

export default function ServiceCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="py-12 text-sm text-[#766B71]">
            Loading category services...
          </div>
        }
      >
        <CategoryServiceContent params={params} />
      </Suspense>
    </main>
  );
}
