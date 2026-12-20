import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { subjectsKeys } from './subjects.api';
import { apiClient } from './client';

export interface SectionBranchSummary {
  id: number;
  name: string;
  address?: string;
}

export interface SectionAcademicYearSummary {
  id: number;
  name: string;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
}

export interface SectionAcademicBranchSummary {
  id: number;
  name: string;
}

export interface Section {
  id: number;
  instituteId: number;
  branchId: number;
  academicYearId: number;
  academicBranchId: number;
  name: string;
  grade: string;
  feeAmount: number;
  /** Currency of the fee; contracts default to it (E10). */
  feeCurrency?: 'SYP' | 'USD';
  createdAt: string;
  updatedAt: string;
  branch?: SectionBranchSummary;
  academicYear?: SectionAcademicYearSummary;
  academicBranch?: SectionAcademicBranchSummary;
  _count?: SectionDetailsCounts;
}

export interface SectionDetailsCounts {
  studentEnrollments: number;
  sectionSubjects: number;
  sectionTeachers: number;
  timetables: number;
}

export interface SectionDetails extends Section {
  _count: SectionDetailsCounts;
}

export interface PaginatedSections {
  data: Section[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SectionsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  academicBranchId?: number;
  grade?: string;
}

export interface CreateSectionPayload {
  name: string;
  academicBranchId: number;
  branchId?: number;
  academicYearId?: number;
  feeAmount: number;
  grade?: string;
}

export interface UpdateSectionPayload {
  name?: string;
  academicBranchId?: number;
  grade?: string;
  feeAmount?: number;
}

export interface UpdateSectionFeePayload {
  feeAmount: number;
  feeCurrency?: 'SYP' | 'USD';
}

export interface SectionSubjectItem {
  id: number;
  instituteId: number;
  sectionId: number;
  subjectId: number;
  teacherId?: number | null;
  subjectMax?: number | string;
  weeklyPeriods: number;
  createdAt: string;
  subject: {
    id: number;
    instituteId: number;
    name: string;
    createdAt: string;
    updatedAt: string;
  };
  teacher?: {
    id: number;
    user: {
      id: number;
      fullName: string;
    };
  } | null;
}

export interface AssignSubjectPayload {
  subjectId: number;
  subjectMax?: number;
  weeklyPeriods?: number;
  teacherId?: number | null;
}

export interface UpdateSectionSubjectPayload {
  subjectMax?: number;
  weeklyPeriods?: number;
  teacherId?: number | null;
}

// --------------------------------------------------------------------------
// API Functions
// --------------------------------------------------------------------------

export async function getSections(
  params?: SectionsQueryParams,
): Promise<PaginatedSections> {
  const { data } = await apiClient.get<PaginatedSections>('/sections', {
    params,
  });
  return data;
}

export async function getSectionById(id: number): Promise<Section> {
  const { data } = await apiClient.get<Section>(`/sections/${id}`);
  return data;
}

export async function getSectionDetails(id: number): Promise<SectionDetails> {
  const { data } = await apiClient.get<SectionDetails>(`/sections/${id}/details`);
  return data;
}

export async function createSection(
  payload: CreateSectionPayload,
): Promise<Section> {
  const { data } = await apiClient.post<Section>('/sections', payload);
  return data;
}

export async function updateSection(
  id: number,
  payload: UpdateSectionPayload,
): Promise<Section> {
  const { data } = await apiClient.patch<Section>(`/sections/${id}`, payload);
  return data;
}

export async function updateSectionFee(
  id: number,
  payload: UpdateSectionFeePayload,
): Promise<Section> {
  const { data } = await apiClient.patch<Section>(`/sections/${id}/fee`, payload);
  return data;
}

export async function getSectionSubjects(
  sectionId: number,
): Promise<SectionSubjectItem[]> {
  const { data } = await apiClient.get<SectionSubjectItem[]>(
    `/sections/${sectionId}/subjects`,
  );
  return data;
}

export async function assignSubjectToSection(
  sectionId: number,
  payload: AssignSubjectPayload,
): Promise<SectionSubjectItem> {
  const { data } = await apiClient.post<SectionSubjectItem>(
    `/sections/${sectionId}/subjects`,
    payload,
  );
  return data;
}

export async function removeSubjectFromSection(
  sectionId: number,
  subjectId: number,
): Promise<{ success: boolean }> {
  const { data } = await apiClient.delete<{ success: boolean }>(
    `/sections/${sectionId}/subjects/${subjectId}`,
  );
  return data;
}

export async function updateSectionSubject(
  sectionId: number,
  subjectId: number,
  payload: UpdateSectionSubjectPayload,
): Promise<SectionSubjectItem> {
  const { data } = await apiClient.patch<SectionSubjectItem>(
    `/sections/${sectionId}/subjects/${subjectId}`,
    payload,
  );
  return data;
}

// --------------------------------------------------------------------------
// React Query Hooks
// --------------------------------------------------------------------------

export const sectionsKeys = {
  all: ['sections'] as const,
  lists: () => [...sectionsKeys.all, 'list'] as const,
  list: (params?: SectionsQueryParams) => [...sectionsKeys.lists(), params] as const,
  details: () => [...sectionsKeys.all, 'detail'] as const,
  detail: (id: number) => [...sectionsKeys.details(), id] as const,
  sectionSubjects: (sectionId: number) =>
    [...sectionsKeys.detail(sectionId), 'subjects'] as const,
};

export function useSectionsQuery(params?: SectionsQueryParams) {
  return useQuery({
    queryKey: sectionsKeys.list(params),
    queryFn: () => getSections(params),
    placeholderData: (prev) => prev,
  });
}

export function useSectionDetailsQuery(
  id: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: sectionsKeys.detail(id),
    queryFn: () => getSectionDetails(id),
    enabled: Boolean(id) && (options?.enabled ?? true),
  });
}

export function useSectionSubjectsQuery(
  sectionId: number,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: sectionsKeys.sectionSubjects(sectionId),
    queryFn: () => getSectionSubjects(sectionId),
    enabled: Boolean(sectionId) && (options?.enabled ?? true),
  });
}

export function useCreateSectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
    },
  });
}

export function useUpdateSectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSectionPayload }) =>
      updateSection(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
    },
  });
}

export function useUpdateSectionFeeMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSectionFeePayload }) =>
      updateSectionFee(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: sectionsKeys.all });
    },
  });
}

export function useSetSectionSubjectsMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ sectionId, subjectIds, periods }: {
      sectionId: number;
      subjectIds: number[];
      periods: { subjectId: number; weeklyPeriods: number }[];
    }) =>
      (await apiClient.put<SectionSubjectItem[]>('/sections/' + sectionId + '/subjects', { subjectIds, periods })).data,
    onSuccess: (plan, { sectionId }) => {
      client.setQueryData(sectionsKeys.sectionSubjects(sectionId), plan);
      void client.invalidateQueries({ queryKey: sectionsKeys.detail(sectionId), exact: true });
      void client.invalidateQueries({ queryKey: sectionsKeys.lists() });
      void client.invalidateQueries({ queryKey: subjectsKeys.all });
    },
  });
}

export function useAssignSubjectToSectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sectionId,
      payload,
    }: {
      sectionId: number;
      payload: AssignSubjectPayload;
    }) => assignSubjectToSection(sectionId, payload),
    onSuccess: (_, { sectionId }) => {
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.sectionSubjects(sectionId),
      });
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.detail(sectionId),
      });
    },
  });
}

export function useUpdateSectionSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sectionId,
      subjectId,
      payload,
    }: {
      sectionId: number;
      subjectId: number;
      payload: UpdateSectionSubjectPayload;
    }) => updateSectionSubject(sectionId, subjectId, payload),
    onSuccess: (_, { sectionId }) => {
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.sectionSubjects(sectionId),
      });
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.detail(sectionId),
      });
    },
  });
}

export function useRemoveSubjectFromSectionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      sectionId,
      subjectId,
    }: {
      sectionId: number;
      subjectId: number;
    }) => removeSubjectFromSection(sectionId, subjectId),
    onSuccess: (_, { sectionId }) => {
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.sectionSubjects(sectionId),
      });
      queryClient.invalidateQueries({
        queryKey: sectionsKeys.detail(sectionId),
      });
    },
  });
}
