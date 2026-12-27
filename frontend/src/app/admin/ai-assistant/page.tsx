"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Bot,
  Database,
  RefreshCw,
  Save,
} from "lucide-react";
import { Card } from "@/components/common/Card";
import { Badge } from "@/components/common/Badge";
import { Button } from "@/components/common/Button";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { useToast } from "@/contexts/ToastContext";
import {
  aiAssistantService,
  type AiConfigDto,
} from "@/services/aiAssistantService";
import type { LanguageCode } from "@/types";

export default function AdminAiAssistantPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();
  const [syncFilter, setSyncFilter] = useState("");
  const [draftConfig, setDraftConfig] = useState<Partial<AiConfigDto>>({});

  const statsQuery = useQuery({
    queryKey: ["admin", "ai", "stats"],
    queryFn: () => aiAssistantService.getAdminStats(),
  });

  const indexQuery = useQuery({
    queryKey: ["admin", "ai", "index", syncFilter],
    queryFn: () =>
      aiAssistantService.getAdminIndexStatus({
        page: 1,
        syncStatus: syncFilter || undefined,
      }),
  });

  const configQuery = useQuery({
    queryKey: ["admin", "ai", "config"],
    queryFn: () => aiAssistantService.getAdminConfig(),
  });

  const feedbackQuery = useQuery({
    queryKey: ["admin", "ai", "feedback"],
    queryFn: () => aiAssistantService.getAdminFeedback(),
  });

  const reindexMutation = useMutation({
    mutationFn: (onlyPending: boolean) => aiAssistantService.reindex(onlyPending),
    onSuccess: (summary) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "ai"] });
      showToast(
        `Synced ${summary.indexed} records (${summary.failed} failed).`,
        summary.failed > 0 ? "info" : "success"
      );
    },
    onError: () => {
      showToast("Failed to reindex AI knowledge base.", "error");
    },
  });

  const saveConfigMutation = useMutation({
    mutationFn: (payload: Partial<AiConfigDto>) =>
      aiAssistantService.updateAdminConfig(payload),
    onSuccess: () => {
      setDraftConfig({});
      queryClient.invalidateQueries({ queryKey: ["admin", "ai", "config"] });
      showToast("AI configuration saved.", "success");
    },
    onError: () => {
      showToast("Failed to save AI configuration.", "error");
    },
  });

  const stats = statsQuery.data;
  const serverCfg = configQuery.data;
  const effectiveCfg: AiConfigDto = {
    enabled: draftConfig.enabled ?? serverCfg?.enabled ?? true,
    supportedLanguages: draftConfig.supportedLanguages ??
      serverCfg?.supportedLanguages ?? ["en", "hi", "gu", "mr"],
    responseLength:
      draftConfig.responseLength ?? serverCfg?.responseLength ?? "standard",
    retrievalLimit:
      draftConfig.retrievalLimit ?? serverCfg?.retrievalLimit ?? 5,
    confidenceThreshold:
      draftConfig.confidenceThreshold ?? serverCfg?.confidenceThreshold ?? 0.15,
    suggestedQuestions:
      draftConfig.suggestedQuestions ?? serverCfg?.suggestedQuestions ?? [],
  };

  const toggleLanguage = (lang: LanguageCode) => {
    const current = effectiveCfg.supportedLanguages;
    const next = current.includes(lang)
      ? current.filter((l) => l !== lang)
      : [...current, lang];
    if (next.length === 0) return;
    setDraftConfig((prev) => ({ ...prev, supportedLanguages: next }));
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="AI Assistant & Knowledge Base"
        description="Monitor RAG synchronization, trigger reindexing, configure retrieval settings, and review AI feedback."
        badge={
          <Badge variant={effectiveCfg.enabled ? "success" : "warning"}>
            {effectiveCfg.enabled ? "Active" : "Disabled"}
          </Badge>
        }
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              disabled={reindexMutation.isPending}
              onClick={() => reindexMutation.mutate(true)}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Sync Pending
            </Button>
            <Button
              size="sm"
              disabled={reindexMutation.isPending}
              onClick={() => reindexMutation.mutate(false)}
            >
              <Database className="h-3.5 w-3.5" />
              {reindexMutation.isPending ? "Reindexing..." : "Reindex All Published"}
            </Button>
          </>
        }
      />

      {/* Knowledge Base Overview Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Card className="p-4">
          <p className="text-xs text-[#766B71]">Indexed Services</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#292329]">
            {stats?.indexedServices ?? "—"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#766B71]">Indexed Schemes</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#292329]">
            {stats?.indexedSchemes ?? "—"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#766B71]">Active Official Sources</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#292329]">
            {stats?.indexedOfficialSources ?? "—"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#766B71]">Pending / Failed</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#292329]">
            {stats ? `${stats.pendingRecords} / ${stats.failedRecords}` : "—"}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-[#766B71]">AI Queries Served</p>
          <p className="mt-1 font-heading text-2xl font-bold text-[#643143]">
            {stats?.totalRequests ?? "—"}
          </p>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* AI Configuration */}
        <Card className="p-5 lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-[#EADFE3] pb-3">
            <Bot className="h-4 w-4 text-[#643143]" />
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Assistant Configuration
            </h2>
          </div>

          <div className="mt-4 space-y-4 text-sm">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs font-medium text-[#292329]">
                Enable Public AI Assistant
              </span>
              <input
                type="checkbox"
                checked={effectiveCfg.enabled}
                onChange={(e) =>
                  setDraftConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="h-4 w-4 rounded border-[#EADFE3] text-[#643143]"
              />
            </label>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-[#292329]">
                Supported Languages
              </span>
              <div className="flex flex-wrap gap-2">
                {(["en", "hi", "gu", "mr"] as LanguageCode[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                      effectiveCfg.supportedLanguages.includes(lang)
                        ? "border-[#643143] bg-[#643143] text-white"
                        : "border-[#EADFE3] bg-white text-[#292329]"
                    }`}
                  >
                    {lang.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Response Length
                </label>
                <select
                  value={effectiveCfg.responseLength}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      responseLength: e.target.value as AiConfigDto["responseLength"],
                    }))
                  }
                  className="w-full rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-xs"
                >
                  <option value="concise">Concise</option>
                  <option value="standard">Standard</option>
                  <option value="detailed">Detailed</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#292329]">
                  Retrieval Limit
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={effectiveCfg.retrievalLimit}
                  onChange={(e) =>
                    setDraftConfig((prev) => ({
                      ...prev,
                      retrievalLimit: Number(e.target.value) || 5,
                    }))
                  }
                  className="w-full rounded-lg border border-[#EADFE3] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#292329]">
                Confidence Threshold ({effectiveCfg.confidenceThreshold})
              </label>
              <input
                type="range"
                min={0}
                max={0.8}
                step={0.05}
                value={effectiveCfg.confidenceThreshold}
                onChange={(e) =>
                  setDraftConfig((prev) => ({
                    ...prev,
                    confidenceThreshold: Number(e.target.value),
                  }))
                }
                className="w-full accent-[#643143]"
              />
            </div>

            <Button
              size="sm"
              disabled={saveConfigMutation.isPending}
              onClick={() => saveConfigMutation.mutate(effectiveCfg)}
            >
              <Save className="h-3.5 w-3.5" />
              {saveConfigMutation.isPending ? "Saving..." : "Save Configuration"}
            </Button>
          </div>
        </Card>

        {/* User Feedback Review */}
        <Card className="p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#EADFE3] pb-3">
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Recent AI Feedback
            </h2>
            <Badge variant="neutral">
              {feedbackQuery.data?.length ?? 0} entries
            </Badge>
          </div>

          <div className="mt-4 max-h-72 space-y-3 overflow-y-auto">
            {(feedbackQuery.data ?? []).length === 0 ? (
              <p className="py-8 text-center text-xs text-[#766B71]">
                No AI assistant feedback recorded yet.
              </p>
            ) : (
              (feedbackQuery.data ?? []).map((fb) => (
                <div
                  key={fb._id}
                  className="rounded-xl border border-[#EADFE3] bg-[#F8F5F6]/60 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#292329]">
                      {fb.subject}
                    </span>
                    <Badge
                      variant={
                        fb.aiFeedbackType === "helpful" ? "success" : "warning"
                      }
                    >
                      {fb.aiFeedbackType || fb.status}
                    </Badge>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-[#766B71]">
                    {fb.message}
                  </p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Knowledge Index Table */}
      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EADFE3] p-4">
          <div>
            <h2 className="font-heading text-sm font-semibold text-[#292329]">
              Indexed Knowledge Documents
            </h2>
            <p className="text-xs text-[#766B71]">
              Last synchronized:{" "}
              {stats?.lastSyncedAt
                ? new Date(stats.lastSyncedAt).toLocaleString("en-IN")
                : "Not synced yet"}
            </p>
          </div>
          <select
            value={syncFilter}
            onChange={(e) => setSyncFilter(e.target.value)}
            className="rounded-lg border border-[#EADFE3] bg-white px-3 py-1.5 text-xs"
          >
            <option value="">All Sync States</option>
            <option value="indexed">Indexed</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {indexQuery.isError && (
          <div className="flex items-center gap-2 bg-red-50 p-3 text-xs text-red-700">
            <AlertCircle className="h-4 w-4" />
            <span>Failed to load knowledge index table.</span>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#EADFE3] bg-[#F8F5F6] font-semibold text-[#766B71]">
              <tr>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Type & State</th>
                <th className="px-4 py-3">Verification</th>
                <th className="px-4 py-3">Sync Status</th>
                <th className="px-4 py-3">Last Indexed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADFE3]">
              {(indexQuery.data?.items ?? []).map((item) => (
                <tr key={item._id} className="hover:bg-[#F8F5F6]/50">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[#292329]">
                      {item.title?.en || item.slug}
                    </div>
                    <div className="text-[#766B71]">/{item.slug}</div>
                  </td>
                  <td className="px-4 py-3 capitalize">
                    {item.contentType} · {item.state}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        item.verificationStatus === "verified"
                          ? "success"
                          : "warning"
                      }
                    >
                      {item.verificationStatus.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        item.syncStatus === "indexed" ? "success" : "warning"
                      }
                    >
                      {item.syncStatus}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-[#766B71]">
                    {item.lastIndexedAt
                      ? new Date(item.lastIndexedAt).toLocaleString("en-IN")
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
