import type { AppReleaseHistory, ReleaseDraft } from '@/src/core/api/app-distribution.api';

export interface AppReleasesState {
  rows: AppReleaseHistory[];
  draft: ReleaseDraft;
  loading: boolean;
  historyError: string | null;
  pending: boolean;
  progress: number;
  status: { text: string; error: boolean } | null;
  patchDraft: (draft: Partial<ReleaseDraft>) => void;
}
