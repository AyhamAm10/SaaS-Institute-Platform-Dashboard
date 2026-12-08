import { apiClient, API_BASE_URL } from './client';
import type { InstituteBrand } from '@/src/theme/institute-brand';

export type AndroidApp = 'parents' | 'teacher' | 'institute-parents' | 'institute-teacher';
export const androidApps: Record<AndroidApp, string> = { parents: 'الأهل والطلاب', teacher: 'الأساتذة', 'institute-parents': 'الأهل والطلاب', 'institute-teacher': 'الأساتذة' };

export interface AppRelease {
  app: AndroidApp;
  version: string;
  versionCode: number;
  releaseNotes: string;
  size: number;
  publishedAt: string;
  downloadPath: string;
}

export interface AppReleaseHistory extends AppRelease {
  id: number;
  active: boolean;
  mandatory: boolean;
  downloads: number;
  originalName: string;
}

export interface ReleaseDraft {
  app: AndroidApp;
  version: string;
  versionCode: string;
  releaseNotes: string;
  policy: 'optional' | 'mandatory';
  file: File | null;
}

export interface PublicInstituteBrand extends InstituteBrand {
  appDownloadTrack?: import('./institutes.api').AppDownloadTrack;
  code: string;
  name: string;
}

export const publicApiUrl = (path: string) => `${API_BASE_URL.replace(/\/$/, '')}${path}`;
export const instituteDownloadPath = (code: string) => `/download/${encodeURIComponent(code)}`;

export async function listAppReleases(): Promise<AppReleaseHistory[]> {
  const { data } = await apiClient.get<AppReleaseHistory[]>('/app-releases');
  return data;
}

export async function publishAppRelease(draft: ReleaseDraft, onProgress: (progress: number) => void): Promise<void> {
  const { file, ...metadata } = draft;
  if (!file) return;
  await apiClient.get('/app-releases/readiness', { params: { app: draft.app } });
  const form = new FormData();
  for (const [key, value] of Object.entries(metadata)) form.append(key, value);
  form.append('file', file);
  await apiClient.post('/app-releases', form, {
    timeout: 640000,
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: ({ total, loaded }) => {
      if (total) onProgress(Math.round((100 * loaded) / total));
    },
  });
}
