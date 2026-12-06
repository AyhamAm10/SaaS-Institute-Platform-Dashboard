import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getApiErrorMessage } from '@/src/core/api';
import { listAppReleases } from '@/src/core/api/app-distribution.api';
import type { AppReleasesStore } from './store/app-releases.store';

export const appReleasesKey = ['app-releases'] as const;

export function AppReleasesQuerySync({ store }: { store: AppReleasesStore }) {
  const query = useQuery({ queryKey: appReleasesKey, queryFn: listAppReleases });
  const { data, isPending, error } = query;
  useEffect(() => {
    store.setState({ rows: data ?? [], loading: isPending, historyError: error && getApiErrorMessage(error, 'تعذر تحميل سجل الإصدارات') });
  }, [store, data, isPending, error]);
  return null;
}
