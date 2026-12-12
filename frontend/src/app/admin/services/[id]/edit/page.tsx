"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { ServiceForm } from "@/components/admin/ServiceForm";
import { useAdminService } from "@/hooks/useAdminCms";
import { getApiErrorMessage } from "@/components/admin/AdminFormUtils";

function EditServiceSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-8 w-56 animate-pulse rounded-lg bg-[#EADFE3]/60" />
      <Card className="h-80 animate-pulse p-6">
        <div className="h-6 w-48 rounded bg-[#F8F5F6]" />
      </Card>
    </div>
  );
}

function AdminEditServiceContent() {
  const params = useParams<{ id: string }>();
  const serviceId = params?.id ?? "";
  const serviceQuery = useAdminService(serviceId);

  if (serviceQuery.isLoading) {
    return <EditServiceSkeleton />;
  }

  if (serviceQuery.isError || !serviceQuery.data) {
    return (
      <Card className="border-red-200 bg-red-50/70 p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-red-700">
          <AlertCircle className="h-4 w-4" />
          <span>
            {getApiErrorMessage(serviceQuery.error, "Unable to load service details.")}
          </span>
        </div>
        <div className="mt-4 flex gap-2">
          <Link href="/admin/services">
            <Button variant="outline" size="sm">
              Back to Services
            </Button>
          </Link>
          <Button size="sm" onClick={() => serviceQuery.refetch()}>
            Retry
          </Button>
        </div>
      </Card>
    );
  }

  return <ServiceForm mode="edit" initialData={serviceQuery.data} />;
}

export default function AdminEditServicePage() {
  return (
    <Suspense fallback={<EditServiceSkeleton />}>
      <AdminEditServiceContent />
    </Suspense>
  );
}
