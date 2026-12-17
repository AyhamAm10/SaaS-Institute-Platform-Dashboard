import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchBranches, fetchLedger, financeKey } from '@/src/core/api/accounting.api';
import { getApiErrorMessage } from '@/src/core/api';
import { useFinanceMirror } from './store/accounting.store';

export function AccountingQuerySync({ branch }: { branch: number }) {
  const from = useFinanceMirror('from');
  const to = useFinanceMirror('to');
  const patch = useFinanceMirror('patch');
  const consolidated = useFinanceMirror('view') === 'branches';
  const query = useQuery({ queryKey: [...financeKey, branch, from, to, consolidated],
    queryFn: async ({ signal }) => {
      const data = await fetchLedger(from, to, signal);
      return data && consolidated ? { ...data, branches: await fetchBranches(from,to,signal) } : data;
    }, gcTime: 0, retry: false });
  useEffect(() => {
    patch({ snapshot: query.data ?? null, loading: query.isPending,
      ...(query.error ? { error: getApiErrorMessage(query.error, 'تعذّر تحميل الحسابات') } : {}) });
  }, [query.data, query.error, query.isPending, patch]);
  return null;
}
