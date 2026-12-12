import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";

const LANGUAGES = [
  { code: "en", name: "English", status: "Active Base" },
  { code: "hi", name: "Hindi (हिन्दी)", status: "Initial Launch" },
  { code: "gu", name: "Gujarati (ગુજરાતી)", status: "Initial Launch" },
];

export default function AdminTranslationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#292329]">
          Translation Management
        </h1>
        <p className="mt-1 text-xs text-[#766B71]">
          Manage regional language coverage for UI labels, checklists, and
          service guides.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {LANGUAGES.map((lang) => (
          <Card key={lang.code} className="p-5">
            <Badge variant="burgundy">{lang.code.toUpperCase()}</Badge>
            <h2 className="mt-3 font-heading text-lg font-semibold text-[#292329]">
              {lang.name}
            </h2>
            <p className="mt-1 text-xs text-[#766B71]">{lang.status}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
