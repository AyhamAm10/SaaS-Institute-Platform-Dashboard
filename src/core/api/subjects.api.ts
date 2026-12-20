import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';

export interface Subject {
  academicBranchId: number | null;
  academicBranch?: { id: number; name: string } | null;
  id: number;
  instituteId: number;
  name: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    sectionSubjects: number;
  };
}

export interface PaginatedSubjects {
  data: Subject[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SubjectsQueryParams {
  academicBranchId?: number;
  page?: number;
  limit?: number;
  search?: string;
}

export interface CreateSubjectPayload {
  academicBranchId: number;
  name: string;
}

export interface UpdateSubjectPayload {
  academicBranchId?: number;
  name?: string;
}

// --------------------------------------------------------------------------
// API Functions
// --------------------------------------------------------------------------

export async function getSubjects(
  params?: SubjectsQueryParams,
): Promise<PaginatedSubjects> {
  const { data } = await apiClient.get<PaginatedSubjects>('/subjects', {
    params,
  });
  return data;
}

export async function getSubjectById(id: number): Promise<Subject> {
  const { data } = await apiClient.get<Subject>(`/subjects/${id}`);
  return data;
}

export async function createSubject(
  payload: CreateSubjectPayload,
): Promise<Subject> {
  const { data } = await apiClient.post<Subject>('/subjects', payload);
  return data;
}

export async function updateSubject(
  id: number,
  payload: UpdateSubjectPayload,
): Promise<Subject> {
  const { data } = await apiClient.patch<Subject>(`/subjects/${id}`, payload);
  return data;
}

export async function deleteSubject(id: number): Promise<void> {
  await apiClient.delete(`/subjects/${id}`);
}

// --------------------------------------------------------------------------
// React Query Hooks
// --------------------------------------------------------------------------

export const subjectsKeys = {
  all: ['subjects'] as const,
  lists: () => [...subjectsKeys.all, 'list'] as const,
  list: (params?: SubjectsQueryParams) => [...subjectsKeys.lists(), params] as const,
  details: () => [...subjectsKeys.all, 'detail'] as const,
  detail: (id: number) => [...subjectsKeys.details(), id] as const,
};

export function useBranchSubjectsQuery(academicBranchId: number) {
  return useQuery({
    queryKey: [...subjectsKeys.lists(), 'branch', academicBranchId],
    enabled: academicBranchId > 0,
    queryFn: async () => {
      const first = await getSubjects({ academicBranchId, limit: 100, page: 1 });
      const rows = [...first.data];
      for (let page = 2; page <= first.totalPages; page++) {
        const next = await getSubjects({ academicBranchId, limit: 100, page });
        rows.push(...next.data);
      }
      return rows;
    },
  });
}

export function useSubjectsQuery(
  params?: SubjectsQueryParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: subjectsKeys.list(params),
    queryFn: () => getSubjects(params),
    placeholderData: (prev) => prev,
    enabled: options?.enabled ?? true,
  });
}

export function useSubjectDetailsQuery(id: number) {
  return useQuery({
    queryKey: subjectsKeys.detail(id),
    queryFn: () => getSubjectById(id),
    enabled: Boolean(id),
  });
}

export function useCreateSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createSubject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectsKeys.all });
    },
  });
}

export function useUpdateSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateSubjectPayload }) =>
      updateSubject(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectsKeys.all });
    },
  });
}

export function useDeleteSubjectMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteSubject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: subjectsKeys.all });
    },
  });
}

// Where a subject is taught (GET /subjects/:id/sections)
export interface SubjectPlacement {
  sectionId: number;
  sectionName: string;
  branchName: string | null;
  academicYearId: number;
  weeklyPeriods: number;
  teacherId: number | null;
  teacherName: string | null;
}

export function useSubjectPlacementsQuery(id: number) {
  return useQuery({
    queryKey: ['subjects', 'placements', id] as const,
    queryFn: async () => (await apiClient.get<SubjectPlacement[]>(`/subjects/${id}/sections`)).data,
    enabled: id > 0,
  });
}
