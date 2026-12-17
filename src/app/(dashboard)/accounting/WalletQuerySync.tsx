'use client';
import { useQuery } from '@tanstack/react-query';
import { AppSelect } from '@/src/components/controllers';
import { fetchWallets, financeKey } from '@/src/core/api/accounting.api';
import { useOperationalContext } from '@/src/core/context/operational-context';
import { PERMISSIONS, useAuth } from '@/src/core/auth';

export function WalletQuerySync({ method, value, change }: {
  method: string; value?: string; change: (value: string) => void;
}) {
  const { activeBranchId } = useOperationalContext();
  const { can } = useAuth();
  const { data } = useQuery({ queryKey: [...financeKey, 'wallets', activeBranchId],
    queryFn: fetchWallets, enabled: !!activeBranchId && can(PERMISSIONS.accountingManage), retry: false });
  const accounts = data?.filter(w => w.method === method) ?? [];
  if (!accounts.length) return null;
  return <AppSelect label="استلام المبلغ في" value={value || String(accounts.find(w => w.isDefault)?.id ?? '')}
    data={accounts.map(w => ({ value: String(w.id), label: w.label }))}
    onChange={(v: string | null) => change(v ?? '')} />;
}
