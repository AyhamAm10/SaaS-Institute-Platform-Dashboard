import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getApiErrorMessage } from '@/src/core/api';
import { publishAppRelease } from '@/src/core/api/app-distribution.api';
import { AppReleasesQuerySync, appReleasesKey } from './AppReleasesQuerySync';
import { AppReleasesContext, createAppReleasesStore, emptyReleaseDraft } from './store/app-releases.store';
import { AppReleasesView } from './ui/AppReleasesView';
import { validateApkDraft } from './utils/apk-preflight';

export function AppReleasesController() {
  const [store] = useState(createAppReleasesStore);
  const queryClient = useQueryClient();
  const publish = useMutation({ mutationFn: (draft: ReturnType<typeof store.getState>['draft']) =>
    publishAppRelease(draft, (progress) => store.setState({ progress })) });

  const submit = async () => {
    const { pending, draft } = store.getState();
    if (pending) return;
    if (!draft.file || !draft.version.trim() || !/^\d+$/.test(draft.versionCode) || !draft.releaseNotes.trim()) {
      store.setState({ status: { text: 'أكمل بيانات الإصدار واختر ملف APK', error: true } });
      return;
    }
    store.setState({ pending: true, progress: 0, status: null });
    try {
      const mismatch = await validateApkDraft(draft.file, draft);
      if (mismatch) {
        store.setState({ status: { text: mismatch, error: true } });
        return;
      }
      await publish.mutateAsync(draft);
      store.setState({ draft: { ...emptyReleaseDraft, app: draft.app }, status: { text: 'تم نشر الإصدار', error: false } });
      await queryClient.invalidateQueries({ queryKey: appReleasesKey });
    } catch (error) {
      store.setState({ status: { text: getApiErrorMessage(error, 'تعذر نشر الإصدار'), error: true } });
    } finally {
      store.setState({ pending: false });
    }
  };

  return (
    <AppReleasesContext.Provider value={store}>
      <AppReleasesQuerySync store={store} />
      <AppReleasesView submit={submit} retry={() => void queryClient.invalidateQueries({ queryKey: appReleasesKey })} />
    </AppReleasesContext.Provider>
  );
}
