import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import { createControllerStore } from '@/src/core/mirror';
import type { ReleaseDraft } from '@/src/core/api/app-distribution.api';
import type { AppReleasesState } from '../state/app-releases.state';

export const emptyReleaseDraft: ReleaseDraft = { app: 'institute-parents', version: '', versionCode: '', releaseNotes: '', policy: 'optional', file: null };

export function createAppReleasesStore() {
  return createControllerStore<AppReleasesState>((set) => ({
    rows: [], draft: emptyReleaseDraft, loading: true, historyError: null, pending: false, progress: 0, status: null,
    patchDraft: (draft) => set((state) => ({ draft: { ...state.draft, ...draft } })),
  }));
}

export type AppReleasesStore = ReturnType<typeof createAppReleasesStore>;
export const AppReleasesContext = createContext<AppReleasesStore | null>(null);

export function useAppReleasesMirror<Key extends keyof AppReleasesState>(key: Key): AppReleasesState[Key] {
  const store = useContext(AppReleasesContext);
  if (!store) throw new Error('AppReleasesContext required');
  return useStore(store, (state) => state[key]);
}
