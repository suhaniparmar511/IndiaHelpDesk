"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ADMIN_DASHBOARD_KEYS } from "@/hooks/useAdminDashboard";
import {
  adminCmsService,
  type CategoryPayload,
  type ContentStatus,
  type ListParams,
  type OfficialSourcePayload,
  type SchemePayload,
  type ServiceGuidePayload,
  type ServicePayload,
  type VerificationStatus,
} from "@/services/adminCmsService";

export const ADMIN_CMS_KEYS = {
  all: ["admin", "cms"] as const,
  categories: (params?: { status?: string }) =>
    [...ADMIN_CMS_KEYS.all, "categories", params ?? {}] as const,
  services: (params?: ListParams) =>
    [...ADMIN_CMS_KEYS.all, "services", params ?? {}] as const,
  service: (id: string) => [...ADMIN_CMS_KEYS.all, "service", id] as const,
  schemes: (params?: ListParams) =>
    [...ADMIN_CMS_KEYS.all, "schemes", params ?? {}] as const,
  scheme: (id: string) => [...ADMIN_CMS_KEYS.all, "scheme", id] as const,
  sources: (params?: ListParams) =>
    [...ADMIN_CMS_KEYS.all, "sources", params ?? {}] as const,
  guides: (params?: ListParams) =>
    [...ADMIN_CMS_KEYS.all, "guides", params ?? {}] as const,
  guide: (id: string) => [...ADMIN_CMS_KEYS.all, "guide", id] as const,
};

function useInvalidateCmsAndDashboard() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ADMIN_CMS_KEYS.all });
    queryClient.invalidateQueries({ queryKey: ADMIN_DASHBOARD_KEYS.all });
    queryClient.invalidateQueries({ queryKey: ["public"] });
  };
}

export function useAdminCategories(params: { status?: string } = {}) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.categories(params),
    queryFn: () => adminCmsService.listCategories(params),
  });
}

export function useCategoryMutations() {
  const invalidate = useInvalidateCmsAndDashboard();
  const create = useMutation({
    mutationFn: (payload: CategoryPayload) => adminCmsService.createCategory(payload),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CategoryPayload> }) =>
      adminCmsService.updateCategory(id, payload),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminCmsService.deleteCategory(id),
    onSuccess: invalidate,
  });
  return { create, update, remove };
}

export function useAdminServices(params: ListParams = {}) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.services(params),
    queryFn: () => adminCmsService.listServices(params),
  });
}

export function useAdminService(id: string) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.service(id),
    queryFn: () => adminCmsService.getServiceById(id),
    enabled: Boolean(id),
  });
}

export function useServiceMutations() {
  const invalidate = useInvalidateCmsAndDashboard();
  const create = useMutation({
    mutationFn: (payload: ServicePayload) => adminCmsService.createService(payload),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<ServicePayload> }) =>
      adminCmsService.updateService(id, payload),
    onSuccess: invalidate,
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContentStatus }) =>
      adminCmsService.updateServiceStatus(id, status),
    onSuccess: invalidate,
  });
  const updateVerification = useMutation({
    mutationFn: ({
      id,
      verificationStatus,
    }: {
      id: string;
      verificationStatus: VerificationStatus;
    }) => adminCmsService.updateServiceVerification(id, verificationStatus),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminCmsService.deleteService(id),
    onSuccess: invalidate,
  });
  return { create, update, updateStatus, updateVerification, remove };
}

export function useAdminSchemes(params: ListParams = {}) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.schemes(params),
    queryFn: () => adminCmsService.listSchemes(params),
  });
}

export function useAdminScheme(id: string) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.scheme(id),
    queryFn: () => adminCmsService.getSchemeById(id),
    enabled: Boolean(id),
  });
}

export function useSchemeMutations() {
  const invalidate = useInvalidateCmsAndDashboard();
  const create = useMutation({
    mutationFn: (payload: SchemePayload) => adminCmsService.createScheme(payload),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<SchemePayload> }) =>
      adminCmsService.updateScheme(id, payload),
    onSuccess: invalidate,
  });
  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContentStatus }) =>
      adminCmsService.updateSchemeStatus(id, status),
    onSuccess: invalidate,
  });
  const updateVerification = useMutation({
    mutationFn: ({
      id,
      verificationStatus,
    }: {
      id: string;
      verificationStatus: VerificationStatus;
    }) => adminCmsService.updateSchemeVerification(id, verificationStatus),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminCmsService.deleteScheme(id),
    onSuccess: invalidate,
  });
  return { create, update, updateStatus, updateVerification, remove };
}

export function useAdminSources(params: ListParams = {}) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.sources(params),
    queryFn: () => adminCmsService.listSources(params),
  });
}

export function useSourceMutations() {
  const invalidate = useInvalidateCmsAndDashboard();
  const create = useMutation({
    mutationFn: (payload: OfficialSourcePayload) => adminCmsService.createSource(payload),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<OfficialSourcePayload>;
    }) => adminCmsService.updateSource(id, payload),
    onSuccess: invalidate,
  });
  const updateVerification = useMutation({
    mutationFn: ({
      id,
      verificationStatus,
      notes,
    }: {
      id: string;
      verificationStatus: VerificationStatus;
      notes?: string;
    }) => adminCmsService.updateSourceVerification(id, { verificationStatus, notes }),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminCmsService.deleteSource(id),
    onSuccess: invalidate,
  });
  return { create, update, updateVerification, remove };
}

export function useAdminGuides(params: ListParams = {}) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.guides(params),
    queryFn: () => adminCmsService.listGuides(params),
  });
}

export function useAdminGuide(id: string) {
  return useQuery({
    queryKey: ADMIN_CMS_KEYS.guide(id),
    queryFn: () => adminCmsService.getGuideById(id),
    enabled: Boolean(id),
  });
}

export function useGuideMutations() {
  const invalidate = useInvalidateCmsAndDashboard();
  const create = useMutation({
    mutationFn: (payload: ServiceGuidePayload) => adminCmsService.createGuide(payload),
    onSuccess: invalidate,
  });
  const update = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ServiceGuidePayload>;
    }) => adminCmsService.updateGuide(id, payload),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminCmsService.deleteGuide(id),
    onSuccess: invalidate,
  });
  return { create, update, remove };
}
