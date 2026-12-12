"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { SchemeForm } from "@/components/admin/SchemeForm";
import { useAdminScheme } from "@/hooks/useAdminCms";
import { getApiErrorMessage } from "@/components/admin/AdminFormUtils";

function EditSchemeSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-[#EADFE3]/60" />
      <Card className="h-80 animate-pulse p-6">
        <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
      </Card>
    </div>
  );
}

function AdminEditSchemeContent() {
  const params = useParams<{ id: string }>();
  const schemeId = params?.id ?? "";
  const schemeQuery = useAdminScheme(schemeId);

  if (schemeQuery.isLoading) {
    return <EditSchemeSkeleton />;
  }

  if (schemeQuery.isError || !schemeQuery.data) {
    return (
      <Card className="border-red-200 bg-red-50/70 p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>
            {getApiErrorMessage(schemeQuery.error, "Unable to load scheme details.")}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          <Link href="/admin/schemes">
            <Button variant="outline" size="sm">
              Back to Schemes
            </Button>
          </Link>
          <Button size="sm" onClick={() => schemeQuery.refetch()}>
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  return <SchemeForm mode="edit" initialData={schemeQuery.data} />;
}

export default function AdminEditSchemePage() {
  return (
    <Suspense fallback={<EditSchemeSkeleton />}>
      <AdminEditSchemeContent />
    </Suspense>
  );
}
