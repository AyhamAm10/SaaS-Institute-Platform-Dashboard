import type { DashboardOverview } from '@/src/core/api';
import type { Exam } from '@/src/core/api';
import type { ExamForm } from '../utils/exams.utils';

export interface Option {
  weight?: number;
  value: string;
  label: string;
}

export interface ExamFilters {
  sectionId: string | null;
  examTypeId: string | null;
  from: string | null;
  to: string | null;
}

/**
 * ExamsState
 *
 * Exams page: filtered list, the create / edit drawer (with the section
 * plan subjects) and the delete modal (force when the exam has marks).
 */
export interface ExamsState {
  /** Home numbers (GET /dashboard/overview) for the KPI cards and charts. */
  overview: DashboardOverview | null;
  syncOverview: (overview: DashboardOverview | null) => void;
  page: number;
  limit: number;
  search: string;
  filters: ExamFilters;
  /** Embedded in a section page: the section is fixed (filter hidden, drawer locked). */
  lockedSection: boolean;
  data: Exam[];
  total: number;
  totalPages: number;
  isLoading: boolean;

  sectionOptions: Option[];
  examTypeOptions: Option[];
  subjectOptions: Option[];
  /** Active supervisors (loaded while the drawer is open, administration only). */
  supervisorOptions: Option[];

  drawerOpened: boolean;
  editing: Exam | null;
  form: ExamForm;
  formErrors: Partial<Record<keyof ExamForm, string>>;
  generalError: string | null;
  isSubmitting: boolean;

  deleteTarget: Exam | null;
  deleteError: string | null;
  isDeleting: boolean;

  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setFilter: <K extends keyof ExamFilters>(key: K, value: ExamFilters[K]) => void;
  openCreate: () => void;
  openEdit: (exam: Exam) => void;
  closeDrawer: () => void;
  setField: <K extends keyof ExamForm>(key: K, value: ExamForm[K]) => void;
  setFormErrors: (errors: Partial<Record<keyof ExamForm, string>>) => void;
  setGeneralError: (error: string | null) => void;
  setIsSubmitting: (value: boolean) => void;
  openDelete: (exam: Exam) => void;
  closeDelete: () => void;
  setDeleteError: (error: string | null) => void;
  setIsDeleting: (value: boolean) => void;
  syncQueryData: (payload: { data: Exam[]; total: number; totalPages: number; isLoading: boolean }) => void;
  syncOptions: (
    key: 'sectionOptions' | 'examTypeOptions' | 'subjectOptions' | 'supervisorOptions',
    options: Option[],
  ) => void;
}
