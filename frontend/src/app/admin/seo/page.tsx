import { Card } from "@/components/common/Card";

export default function AdminSeoPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#292329]">
          SEO Management
        </h1>
        <p className="mt-1 text-xs text-[#766B71]">
          Configure default metadata templates, canonical base URL, and sitemap
          indexing rules.
        </p>
      </div>

      <Card className="space-y-4 p-6">
        <div>
          <label className="block text-xs font-semibold uppercase text-[#766B71]">
            Default Title Template
          </label>
          <input
            type="text"
            defaultValue="%s | IndiaHelpDesk"
            className="mt-1.5 h-10 w-full rounded-lg border border-[#EADFE3] bg-white px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase text-[#766B71]">
            Default Meta Description
          </label>
          <textarea
            rows={3}
            defaultValue="Discover Indian government services, welfare schemes, document checklists, and verified official portal links."
            className="mt-1.5 w-full rounded-lg border border-[#EADFE3] bg-white p-3 text-sm"
          />
        </div>
      </Card>
    </div>
  );
}
