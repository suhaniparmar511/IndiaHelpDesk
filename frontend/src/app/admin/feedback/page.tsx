import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import type { AdminFeedbackRecord } from "@/types";

const SAMPLE_FEEDBACK: AdminFeedbackRecord[] = [
  {
    id: "fb-1",
    type: "Correction",
    target: "Income Certificate (Gujarat)",
    message: "Placeholder queue item — connect backend /api/feedback.",
    status: "Open",
    submittedAt: "2026-12-01",
  },
];

export default function AdminFeedbackPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#292329]">
          User Feedback Management
        </h1>
        <p className="mt-1 text-xs text-[#766B71]">
          Review citizen correction reports and broken official link alerts.
        </p>
      </div>

      <Card className="overflow-x-auto p-4">
        <table className="w-full min-w-[540px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#EADFE3] text-xs uppercase text-[#766B71]">
              <th className="py-3 pr-4">Type</th>
              <th className="py-3 pr-4">Target</th>
              <th className="py-3 pr-4">Message</th>
              <th className="py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EADFE3]">
            {SAMPLE_FEEDBACK.map((fb) => (
              <tr key={fb.id}>
                <td className="py-3 pr-4">
                  <Badge variant="default">{fb.type}</Badge>
                </td>
                <td className="py-3 pr-4 font-medium text-[#292329]">
                  {fb.target}
                </td>
                <td className="py-3 pr-4 text-xs text-[#766B71]">
                  {fb.message}
                </td>
                <td className="py-3">
                  <Badge variant="warning">{fb.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
