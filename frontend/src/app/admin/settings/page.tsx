import { Globe, Layers, Server, Settings, ShieldCheck } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { BRAND_NAME, BRAND_SLOGAN } from "@/constants/brand";

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <AdminPageHeader
        title="Admin Settings"
        description="Platform configuration overview for languages, coverage scope, brand identity, and backend connectivity."
        badge={
          <Badge variant="default">
            <Settings className="h-3 w-3" />
            System Config
          </Badge>
        }
      />

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <Layers className="h-4 w-4 text-[#643143]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Brand &amp; Coverage
            </h2>
          </div>

          <div className="divide-y divide-[#EADFE3] text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-[#766B71]">Platform Name</span>
              <span className="font-semibold text-[#292329]">{BRAND_NAME}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#766B71]">Tagline</span>
              <span className="font-medium text-[#643143]">{BRAND_SLOGAN}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-[#766B71]">Coverage Scope</span>
              <span className="font-semibold text-[#292329]">
                Central + States &amp; UTs
              </span>
            </div>
          </div>
        </Card>

        <Card className="space-y-4 p-6">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <Globe className="h-4 w-4 text-[#643143]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Languages &amp; Localization
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between py-1">
              <span className="text-[#766B71]">Enabled Languages</span>
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="burgundy">EN</Badge>
                <Badge variant="default">HI</Badge>
                <Badge variant="default">GU</Badge>
                <Badge variant="default">MR</Badge>
              </div>
            </div>
            <p className="rounded-lg border border-[#EADFE3] bg-[#F8F5F6] p-3 text-xs leading-relaxed text-[#766B71]">
              Default language for first-time visitors is English (`en`). All
              admin and citizen views share the global `LanguageContext`.
            </p>
          </div>
        </Card>

        <Card className="space-y-4 p-6 md:col-span-2">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <Server className="h-4 w-4 text-[#16845B]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Security &amp; Infrastructure
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
              <span className="block font-semibold text-[#292329]">
                Backend API
              </span>
              <span className="mt-1 block font-mono text-[#766B71]">
                NEXT_PUBLIC_API_URL
              </span>
            </div>
            <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
              <span className="block font-semibold text-[#292329]">
                Database
              </span>
              <span className="mt-1 block font-mono text-[#766B71]">
                MongoDB Atlas (india_helpdesk)
              </span>
            </div>
            <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4">
              <div className="flex items-center gap-1.5 font-semibold text-[#292329]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#16845B]" />
                Admin Auth Isolation
              </div>
              <span className="mt-1 block text-[#766B71]">
                Separate `admins` collection &amp; JWT RBAC
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
