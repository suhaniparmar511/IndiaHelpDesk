import { Globe, Info, SearchCode, ShieldCheck } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { BRAND_NAME, BRAND_SLOGAN } from "@/constants/brand";

export default function AdminSeoPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AdminPageHeader
        title="SEO Management"
        description="Reference view for default metadata templates, indexing rules, and Open Graph branding configured in the Next.js App Router."
        badge={
          <Badge variant="default">
            <SearchCode className="h-3 w-3" />
            App Router Metadata
          </Badge>
        }
      />

      <Card className="border-[#EADFE3] bg-[#F8F5F6]/70 p-4">
        <div className="flex items-start gap-2.5 text-xs text-[#766B71]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#643143]" />
          <p>
            SEO defaults are currently managed in source code (`src/app/layout.tsx`
            and per-route `generateMetadata`). This console displays the active
            platform defaults for review.
          </p>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <Globe className="h-4 w-4 text-[#643143]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Default Metadata Templates
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                Title Template
              </span>
              <p className="mt-1 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-3 py-2 font-mono text-xs text-[#292329]">
                %s | {BRAND_NAME}
              </p>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                Brand Slogan
              </span>
              <p className="mt-1 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-3 py-2 text-xs font-medium text-[#292329]">
                {BRAND_SLOGAN}
              </p>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#766B71]">
                Default Meta Description
              </span>
              <p className="mt-1 rounded-lg border border-[#EADFE3] bg-[#F8F5F6] px-3 py-2 text-xs leading-relaxed text-[#292329]">
                Discover Indian government services, welfare schemes, document
                checklists, and verified official portal links.
              </p>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <ShieldCheck className="h-4 w-4 text-[#16845B]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Indexing &amp; Crawl Policy
            </h2>
          </div>

          <div className="divide-y divide-[#EADFE3] text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#766B71]">Public Routes</span>
              <Badge variant="success">index, follow</Badge>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#766B71]">Admin Console (`/admin/*`)</span>
              <Badge variant="warning">noindex, nofollow</Badge>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#766B71]">Canonical Base URL</span>
              <span className="font-mono text-[#292329]">NEXT_PUBLIC_SITE_URL</span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-[#766B71]">Sitemap Route</span>
              <span className="font-mono text-[#292329]">/sitemap.xml</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
