import type { DashboardOverview } from '@/src/core/api';
import {
  AcademicBranch,
  AcademicYear,
  Section,
  SectionDetails,
  SectionSubjectItem,
} from '@/src/core/api';

/**
 * SectionsState
 *
 * Domain state schema for the Sections page controller.
 * Defines all state properties, derived data slots, and action signatures.
 * Adheres strictly to the Controller Component Pattern (role.md).
 */
export interface SectionsState {
  /** Home numbers (GET /dashboard/overview) for the KPI cards and charts. */
  overview: DashboardOverview | null;
  syncOverview: (overview: DashboardOverview | null) => void;
  // ── Pagination & Filters ──
  page: number;
  limit: number;
  search: string;
  selectedBranchId: string | null;
  filterOptionsRequested: boolean;

  // ── Query-Derived Data (synced from React Query) ──
  data: Section[];
  total: number;
  totalPages: number;
  isLoading: boolean;
  isFetching: boolean;

  // ── Academic Years & Academic Branches (for filter options & modal) ──
  academicYears: AcademicYear[];
  academicBranches: AcademicBranch[];

  // ── Form Modal State (Section Create / Edit) ──
  formModalOpened: boolean;
  selectedSection: Section | null;
  sectionForm: {
    name: string;
    academicBranchId: string | null;
    academicYearId: string | null;
    feeAmount: string;
  };
  sectionFormError: string | null;

  // ── Fee Modal State ──
  feeModalOpened: boolean;
  feeSection: Section | null;
  feeFormAmount: string;
  feeFormCurrency: 'SYP' | 'USD';
  feeError: string | null;

  // ── Details Drawer State ──
  drawerOpened: boolean;
  detailsActiveTab: string;
  detailSectionId: number | null;
  detailsData: SectionDetails | null;
  sectionSubjectsData: SectionSubjectItem[];
  isLoadingDetails: boolean;
  isLoadingSectionSubjects: boolean;

  // ── Academic Branches Management Modal State ──
  branchesModalOpened: boolean;
  branchForm: {
    name: string;
    description: string;
  };
  branchError: string | null;
  branchSuccess: string | null;

  // ── Section Subjects Assignment State ──
  subjectSelection: number[] | null;
  periodDraft: Record<number, string>;
  setPeriodDraft: (values: Record<number, string>) => void;
  setSubjectSelection: (ids: number[] | null) => void;

  // ── Mutation Loading ──
  formSubmitting: boolean;
  feeSubmitting: boolean;
  branchSubmitting: boolean;

  // ── Actions: Section Subjects ──

  // ── Actions: Pagination & Filters ──
  setPage: (page: number) => void;
  setSearch: (search: string) => void;
  setSelectedBranchId: (branchId: string | null) => void;
  requestFilterOptions: () => void;

  // ── Actions: Form Modal ──
  openCreate: () => void;
  openEdit: (section: Section) => void;
  closeFormModal: () => void;
  setSectionFormField: (
    field: 'name' | 'academicBranchId' | 'academicYearId' | 'feeAmount',
    value: string | null,
  ) => void;
  setSectionFormError: (error: string | null) => void;
  resetSectionForm: () => void;

  // ── Actions: Fee Modal ──
  openFeeModal: (section: Section) => void;
  closeFeeModal: () => void;
  setFeeFormAmount: (amount: string) => void;
  setFeeFormCurrency: (currency: 'SYP' | 'USD') => void;
  setFeeError: (error: string | null) => void;

  // ── Actions: Details Drawer ──
  openDetails: (section: Section, tab?: string) => void;
  setDetailsActiveTab: (tab: string) => void;
  closeDrawer: () => void;

  // ── Actions: Branches Modal ──
  openBranchesModal: () => void;
  closeBranchesModal: () => void;
  setBranchFormField: (field: 'name' | 'description', value: string) => void;
  resetBranchForm: () => void;
  setBranchError: (error: string | null) => void;
  setBranchSuccess: (success: string | null) => void;

  // ── Actions: Query Sync ──
  syncQueryData: (payload: {
    data: Section[];
    total: number;
    totalPages: number;
    isLoading: boolean;
    isFetching: boolean;
  }) => void;
  syncAcademicYears: (years: AcademicYear[]) => void;
  syncAcademicBranches: (branches: AcademicBranch[]) => void;
  syncSectionDetails: (details: SectionDetails | null, isLoading: boolean) => void;
  syncSectionSubjects: (subjects: SectionSubjectItem[], isLoading: boolean) => void;

  // ── Actions: Mutations (orchestrated externally) ──
  setFormSubmitting: (submitting: boolean) => void;
  setFeeSubmitting: (submitting: boolean) => void;
  setBranchSubmitting: (submitting: boolean) => void;
}

/**
 * Initial props for the Sections controller.
 */
export type SectionsInitialProps = Record<string, never>;
