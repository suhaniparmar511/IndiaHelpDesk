"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  FileEdit,
  FileText,
  FolderKanban,
  Landmark,
  MessageSquare,
  Plus,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Button } from "@/components/common/Button";
import { Badge } from "@/components/common/Badge";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import {
  useCategoryDistribution,
  useContentOverview,
  useDashboardStats,
  useMonthlyGrowth,
  useRecentActivity,
  useRecentContent,
  useRefreshAdminDashboard,
  useStateDistribution,
  useVerificationStatus,
} from "@/hooks/useAdminDashboard";

function StatSkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {Array.from({ length: 10 }).map((_, idx) => (
        <Card key={idx} className="p-5 animate-pulse">
          <div className="flex items-center justify-between">
            <div className="h-3 w-24 rounded bg-[#EADFE3]" />
            <div className="h-8 w-8 rounded-lg bg-[#F8F5F6]" />
          </div>
          <div className="mt-4 h-7 w-16 rounded bg-[#F8F5F6]" />
          <div className="mt-2 h-2.5 w-28 rounded bg-[#F8F5F6]" />
        </Card>
      ))}
    </div>
  );
}

function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <Card className="border-red-200 bg-red-50/70 p-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 text-sm text-[#C64747]">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
        <Button variant="outline" size="sm" onClick={onRetry}>
          <RefreshCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      </div>
    </Card>
  );
}

function formatDate(iso?: string) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboardPage() {
  const { adminUser, isAuthenticated } = useAdminAuth();
  const refreshAll = useRefreshAdminDashboard();

  const statsQuery = useDashboardStats(isAuthenticated);
  const overviewQuery = useContentOverview(isAuthenticated);
  const growthQuery = useMonthlyGrowth(isAuthenticated);
  const categoryQuery = useCategoryDistribution(isAuthenticated);
  const stateQuery = useStateDistribution(isAuthenticated);
  const verificationQuery = useVerificationStatus(isAuthenticated);
  const activityQuery = useRecentActivity(isAuthenticated, 8);
  const recentContentQuery = useRecentContent(isAuthenticated, 5);

  const isRefreshing =
    statsQuery.isFetching ||
    overviewQuery.isFetching ||
    growthQuery.isFetching ||
    activityQuery.isFetching;

  const stats = statsQuery.data;
  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const metricCards = stats
    ? [
        {
          label: "Total Services",
          value: stats.totalServices,
          note: "Active (non-archived)",
          icon: FileText,
          href: "/admin/services",
          tone: "bg-[#F5EDEF] text-[#643143]",
        },
        {
          label: "Published Services",
          value: stats.publishedServices,
          note: "Live for citizens",
          icon: CheckCircle2,
          href: "/admin/services",
          tone: "bg-emerald-50 text-[#16845B]",
        },
        {
          label: "Draft Services",
          value: stats.draftServices,
          note: "In editorial review",
          icon: FileEdit,
          href: "/admin/services",
          tone: "bg-amber-50 text-[#C68A24]",
        },
        {
          label: "Total Schemes",
          value: stats.totalSchemes,
          note: "Active (non-archived)",
          icon: Landmark,
          href: "/admin/schemes",
          tone: "bg-[#F5EDEF] text-[#643143]",
        },
        {
          label: "Published Schemes",
          value: stats.publishedSchemes,
          note: "Live for citizens",
          icon: BookOpen,
          href: "/admin/schemes",
          tone: "bg-emerald-50 text-[#16845B]",
        },
        {
          label: "Total Categories",
          value: stats.totalCategories,
          note: "Service domains",
          icon: FolderKanban,
          href: "/admin/categories",
          tone: "bg-[#F8F5F6] text-[#643546]",
        },
        {
          label: "Registered Users",
          value: stats.totalRegisteredUsers,
          note: "Citizen accounts",
          icon: Users,
          tone: "bg-[#F8F5F6] text-[#292329]",
        },
        {
          label: "Total Admins",
          value: stats.totalAdmins,
          note: "Authorized admins",
          icon: UserCheck,
          tone: "bg-[#F8F5F6] text-[#292329]",
        },
        {
          label: "Total Feedback",
          value: stats.totalFeedback,
          note: `${stats.openFeedback} open`,
          icon: MessageSquare,
          href: "/admin/feedback",
          tone: "bg-[#F5EDEF] text-[#643143]",
        },
        {
          label: "Pending Verifications",
          value: stats.pendingSourceVerifications,
          note: `${stats.verifiedSources} verified sources`,
          icon: Clock,
          href: "/admin/sources",
          tone: "bg-amber-50 text-[#C68A24]",
        },
      ]
    : [];

  const maxGrowth = Math.max(
    1,
    ...(growthQuery.data || []).map((g) =>
      Math.max(g.services, g.schemes, g.users)
    )
  );
  const maxCategory = Math.max(
    1,
    ...(categoryQuery.data || []).map((c) => c.count)
  );
  const maxState = Math.max(
    1,
    ...(stateQuery.data || []).map((s) => s.count)
  );

  const overviewTotal = overviewQuery.data
    ? Math.max(
        1,
        overviewQuery.data.publishedContent +
          overviewQuery.data.draftContent +
          overviewQuery.data.archivedContent
      )
    : 1;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title={`Welcome back, ${adminUser?.name?.split(" ")[0] || "Admin"}`}
        description="Real-time metrics, source verification status, and editorial activity from MongoDB Atlas."
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EADFE3] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#766B71]">
            <Calendar className="h-3 w-3 text-[#643143]" />
            {todayLabel}
          </span>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refreshAll()}
              disabled={isRefreshing}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </Button>
            <Link href="/admin/sources">
              <Button variant="secondary" size="sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verify Sources
              </Button>
            </Link>
            <Link href="/admin/services/new">
              <Button size="sm">
                <Plus className="h-3.5 w-3.5" />
                Add Service
              </Button>
            </Link>
          </>
        }
      />

      {/* 10 Real-time Database Metric Cards */}
      {statsQuery.isLoading ? (
        <StatSkeletonGrid />
      ) : statsQuery.isError ? (
        <ErrorBox
          message="Failed to load dashboard statistics from the backend API."
          onRetry={() => statsQuery.refetch()}
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {metricCards.map((m) => {
            const Icon = m.icon;
            const inner = (
              <Card
                hover={Boolean(m.href)}
                className="flex h-full flex-col justify-between p-5"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-[#766B71]">
                    {m.label}
                  </span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.tone}`}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                </div>
                <div className="mt-3">
                  <p className="font-heading text-2xl font-bold tracking-tight text-[#292329]">
                    {m.value.toLocaleString("en-IN")}
                  </p>
                  <p className="mt-1 text-[11px] text-[#766B71]">{m.note}</p>
                </div>
              </Card>
            );
            return m.href ? (
              <Link key={m.label} href={m.href} className="block h-full">
                {inner}
              </Link>
            ) : (
              <div key={m.label} className="h-full">
                {inner}
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Actions Bar */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#766B71]">
            Quick Actions
          </span>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/services/new">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5 text-[#643143]" />
                New Service
              </Button>
            </Link>
            <Link href="/admin/schemes/new">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5 text-[#643143]" />
                New Scheme
              </Button>
            </Link>
            <Link href="/admin/guides/new">
              <Button variant="outline" size="sm">
                <Plus className="h-3.5 w-3.5 text-[#643143]" />
                New Guide
              </Button>
            </Link>
            <Link href="/admin/categories">
              <Button variant="outline" size="sm">
                <FolderKanban className="h-3.5 w-3.5 text-[#643143]" />
                Categories
              </Button>
            </Link>
            <Link href="/admin/ai-assistant">
              <Button variant="outline" size="sm">
                <BookOpen className="h-3.5 w-3.5 text-[#643143]" />
                AI Knowledge
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Analytics Row 1: Content Overview + Verification Status */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Content Overview
              </h2>
              <p className="mt-0.5 text-xs text-[#766B71]">
                Distribution across published, draft, and archived entries
              </p>
            </div>
          </div>

          {overviewQuery.isLoading ? (
            <div className="mt-5 h-28 animate-pulse rounded-xl bg-[#F8F5F6]" />
          ) : overviewQuery.isError ? (
            <div className="mt-4">
              <ErrorBox
                message="Could not load content overview."
                onRetry={() => overviewQuery.refetch()}
              />
            </div>
          ) : overviewQuery.data ? (
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5">
                  <span className="text-[11px] font-medium text-[#16845B]">
                    Published
                  </span>
                  <p className="mt-1 font-heading text-xl font-bold text-[#292329]">
                    {overviewQuery.data.publishedContent}
                  </p>
                </div>
                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-3.5">
                  <span className="text-[11px] font-medium text-[#C68A24]">
                    Draft
                  </span>
                  <p className="mt-1 font-heading text-xl font-bold text-[#292329]">
                    {overviewQuery.data.draftContent}
                  </p>
                </div>
                <div className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-3.5">
                  <span className="text-[11px] font-medium text-[#766B71]">
                    Archived
                  </span>
                  <p className="mt-1 font-heading text-xl font-bold text-[#292329]">
                    {overviewQuery.data.archivedContent}
                  </p>
                </div>
              </div>
              <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[#F8F5F6]">
                <div
                  className="bg-[#16845B] transition-all"
                  style={{
                    width: `${Math.round(
                      (overviewQuery.data.publishedContent / overviewTotal) * 100
                    )}%`,
                  }}
                />
                <div
                  className="bg-[#C68A24] transition-all"
                  style={{
                    width: `${Math.round(
                      (overviewQuery.data.draftContent / overviewTotal) * 100
                    )}%`,
                  }}
                />
                <div
                  className="bg-[#EADFE3] transition-all"
                  style={{
                    width: `${Math.round(
                      (overviewQuery.data.archivedContent / overviewTotal) * 100
                    )}%`,
                  }}
                />
              </div>
            </div>
          ) : null}
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Official Source Verification
              </h2>
              <p className="mt-0.5 text-xs text-[#766B71]">
                Manual review pipeline for linked government portals
              </p>
            </div>
            <Link
              href="/admin/sources"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
            >
              Manage
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {verificationQuery.isLoading ? (
            <div className="mt-5 h-28 animate-pulse rounded-xl bg-[#F8F5F6]" />
          ) : verificationQuery.isError ? (
            <div className="mt-4">
              <ErrorBox
                message="Could not load verification breakdown."
                onRetry={() => verificationQuery.refetch()}
              />
            </div>
          ) : verificationQuery.data && verificationQuery.data.total === 0 ? (
            <p className="mt-5 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#766B71]">
              No official sources added yet.
            </p>
          ) : verificationQuery.data ? (
            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[#EADFE3] bg-white p-3.5">
                <Badge variant="success">Verified</Badge>
                <p className="mt-2 font-heading text-xl font-bold text-[#292329]">
                  {verificationQuery.data.verified}
                </p>
              </div>
              <div className="rounded-xl border border-[#EADFE3] bg-white p-3.5">
                <Badge variant="warning">Pending</Badge>
                <p className="mt-2 font-heading text-xl font-bold text-[#292329]">
                  {verificationQuery.data.pending}
                </p>
              </div>
              <div className="rounded-xl border border-[#EADFE3] bg-white p-3.5">
                <Badge variant="neutral">Unverified</Badge>
                <p className="mt-2 font-heading text-xl font-bold text-[#292329]">
                  {verificationQuery.data.unverified}
                </p>
              </div>
              <div className="rounded-xl border border-[#EADFE3] bg-white p-3.5">
                <Badge variant="default">Needs Review</Badge>
                <p className="mt-2 font-heading text-xl font-bold text-[#292329]">
                  {verificationQuery.data.needs_review}
                </p>
              </div>
            </div>
          ) : null}
        </Card>
      </div>

      {/* Analytics Row 2: Monthly Growth + Category & State Distributions */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6">
          <h2 className="font-heading text-base font-semibold text-[#292329]">
            Monthly Content &amp; User Growth
          </h2>
          <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-[#766B71]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#643143]" />
              Services
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#C68A24]" />
              Schemes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#16845B]" />
              Users
            </span>
          </div>
          {growthQuery.isLoading ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-[#F8F5F6]" />
          ) : growthQuery.isError ? (
            <div className="mt-4">
              <ErrorBox
                message="Could not load monthly growth."
                onRetry={() => growthQuery.refetch()}
              />
            </div>
          ) : !growthQuery.data || growthQuery.data.length === 0 ? (
            <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#766B71]">
              Insufficient timestamped data to display monthly trends yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {growthQuery.data.map((point) => (
                <div key={point.month} className="space-y-1.5 text-xs">
                  <div className="flex justify-between font-medium text-[#292329]">
                    <span>{point.month}</span>
                    <span className="text-[#766B71]">
                      {point.services} · {point.schemes} · {point.users}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <div className="h-2 overflow-hidden rounded-full bg-[#F8F5F6]">
                      <div
                        className="h-full rounded-full bg-[#643143]"
                        style={{
                          width: `${Math.round((point.services / maxGrowth) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F8F5F6]">
                      <div
                        className="h-full rounded-full bg-[#C68A24]"
                        style={{
                          width: `${Math.round((point.schemes / maxGrowth) * 100)}%`,
                        }}
                      />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-[#F8F5F6]">
                      <div
                        className="h-full rounded-full bg-[#16845B]"
                        style={{
                          width: `${Math.round((point.users / maxGrowth) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-heading text-base font-semibold text-[#292329]">
            Services by Category
          </h2>
          {categoryQuery.isLoading ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-[#F8F5F6]" />
          ) : categoryQuery.isError ? (
            <div className="mt-4">
              <ErrorBox
                message="Could not load category distribution."
                onRetry={() => categoryQuery.refetch()}
              />
            </div>
          ) : !categoryQuery.data || categoryQuery.data.length === 0 ? (
            <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#766B71]">
              No services categorized yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {categoryQuery.data.map((item) => (
                <div key={item.slug} className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="truncate font-medium text-[#292329]">
                      {item.name}
                    </span>
                    <span className="shrink-0 font-semibold text-[#643143]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F8F5F6]">
                    <div
                      className="h-full rounded-full bg-[#643143]"
                      style={{
                        width: `${Math.round((item.count / maxCategory) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="p-6">
          <h2 className="font-heading text-base font-semibold text-[#292329]">
            Services by State
          </h2>
          {stateQuery.isLoading ? (
            <div className="mt-4 h-36 animate-pulse rounded-xl bg-[#F8F5F6]" />
          ) : stateQuery.isError ? (
            <div className="mt-4">
              <ErrorBox
                message="Could not load state distribution."
                onRetry={() => stateQuery.refetch()}
              />
            </div>
          ) : !stateQuery.data || stateQuery.data.length === 0 ? (
            <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#766B71]">
              No state-level service records yet.
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {stateQuery.data.map((item) => (
                <div key={item.state} className="space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="truncate font-medium text-[#292329]">
                      {item.state}
                    </span>
                    <span className="shrink-0 font-semibold text-[#643143]">
                      {item.count}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#F8F5F6]">
                    <div
                      className="h-full rounded-full bg-[#643546]"
                      style={{
                        width: `${Math.round((item.count / maxState) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Recent Activity Log */}
      <Card className="p-6">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="font-heading text-base font-semibold text-[#292329]">
              Recent Activity Log
            </h2>
            <p className="mt-0.5 text-xs text-[#766B71]">
              Latest administrative mutations recorded in MongoDB
            </p>
          </div>
          <Badge variant="default">Live AdminLog</Badge>
        </div>

        {activityQuery.isLoading ? (
          <div className="mt-4 h-32 animate-pulse rounded-xl bg-[#F8F5F6]" />
        ) : activityQuery.isError ? (
          <div className="mt-4">
            <ErrorBox
              message="Failed to load recent admin activity."
              onRetry={() => activityQuery.refetch()}
            />
          </div>
        ) : !activityQuery.data || activityQuery.data.length === 0 ? (
          <p className="mt-4 rounded-xl border border-[#EADFE3] bg-[#F8F5F6] p-4 text-xs text-[#766B71]">
            No administrative activity recorded yet.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#EADFE3] text-sm">
            {activityQuery.data.map((log) => (
              <div
                key={log._id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#292329]">
                    {log.description || `${log.action} ${log.entityType}`}
                  </p>
                  <p className="mt-0.5 text-xs text-[#766B71]">
                    By {log.admin?.name || "System"} · {log.action} ·{" "}
                    {log.entityType}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-[#766B71]">
                  {formatDate(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recently Added Content */}
      {recentContentQuery.isError ? (
        <ErrorBox
          message="Failed to load recently added content."
          onRetry={() => recentContentQuery.refetch()}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Recently Added Services
              </h2>
              <Link
                href="/admin/services"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
              >
                View all
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recentContentQuery.isLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-xl bg-[#F8F5F6]" />
            ) : !recentContentQuery.data?.recentServices.length ? (
              <p className="mt-4 text-xs text-[#766B71]">
                No services in database yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EADFE3] text-sm">
                {recentContentQuery.data.recentServices.map((svc) => (
                  <li
                    key={svc._id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#292329]">
                        {svc.title?.en}
                      </p>
                      <p className="text-xs text-[#766B71]">
                        {svc.state} · {formatDate(svc.createdAt)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        svc.status === "published" ? "success" : "warning"
                      }
                    >
                      {svc.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Recently Added Schemes
              </h2>
              <Link
                href="/admin/schemes"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
              >
                View all
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recentContentQuery.isLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-xl bg-[#F8F5F6]" />
            ) : !recentContentQuery.data?.recentSchemes.length ? (
              <p className="mt-4 text-xs text-[#766B71]">
                No schemes in database yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EADFE3] text-sm">
                {recentContentQuery.data.recentSchemes.map((sch) => (
                  <li
                    key={sch._id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#292329]">
                        {sch.name?.en}
                      </p>
                      <p className="text-xs text-[#766B71]">
                        {sch.state} · {formatDate(sch.createdAt)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        sch.status === "published" ? "success" : "warning"
                      }
                    >
                      {sch.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Latest Feedback
              </h2>
              <Link
                href="/admin/feedback"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
              >
                Manage
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recentContentQuery.isLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-xl bg-[#F8F5F6]" />
            ) : !recentContentQuery.data?.latestFeedback.length ? (
              <p className="mt-4 text-xs text-[#766B71]">
                No feedback submitted yet.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EADFE3] text-sm">
                {recentContentQuery.data.latestFeedback.map((fb) => (
                  <li
                    key={fb._id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#292329]">
                        {fb.subject}
                      </p>
                      <p className="text-xs text-[#766B71]">
                        {fb.name} · {formatDate(fb.createdAt)}
                      </p>
                    </div>
                    <Badge variant="neutral">{fb.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-base font-semibold text-[#292329]">
                Pending Source Verifications
              </h2>
              <Link
                href="/admin/sources"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#643143] hover:underline"
              >
                Review
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {recentContentQuery.isLoading ? (
              <div className="mt-4 h-24 animate-pulse rounded-xl bg-[#F8F5F6]" />
            ) : !recentContentQuery.data?.pendingSources.length ? (
              <p className="mt-4 text-xs text-[#766B71]">
                No sources pending verification.
              </p>
            ) : (
              <ul className="mt-4 divide-y divide-[#EADFE3] text-sm">
                {recentContentQuery.data.pendingSources.map((src) => (
                  <li
                    key={src._id}
                    className="flex items-center justify-between gap-2 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#292329]">
                        {src.title}
                      </p>
                      <p className="text-xs text-[#766B71]">
                        {src.state} · {formatDate(src.createdAt)}
                      </p>
                    </div>
                    <Badge variant="warning">{src.verificationStatus}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
