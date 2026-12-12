import { Card } from "@/components/common/Card";

export default function AdminSettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#292329]">
          Admin Settings
        </h1>
        <p className="mt-1 text-xs text-[#766B71]">
          Platform configuration for launch states, languages, and verification
          cadence.
        </p>
      </div>

      <Card className="space-y-4 p-6 text-sm text-[#292329]">
        <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
          <span>Active Launch State</span>
          <span className="font-semibold text-[#643143]">Gujarat + Central</span>
        </div>
        <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
          <span>Enabled Languages</span>
          <span className="font-semibold text-[#643143]">EN, HI, GU</span>
        </div>
        <div className="flex items-center justify-between">
          <span>Backend API Connection</span>
          <span className="text-xs text-[#766B71]">
            Configured via NEXT_PUBLIC_API_URL
          </span>
        </div>
      </Card>
    </div>
  );
}
