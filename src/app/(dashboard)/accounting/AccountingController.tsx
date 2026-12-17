import { useEffect, useState } from 'react';
import { Alert } from '@mantine/core';
import { useAuth, PERMISSIONS } from '@/src/core/auth';
import { UserRole } from '@/src/core/api/types';
import { useOperationalContext } from '@/src/core/context/operational-context';
import { AccountingQuerySync } from './AccountingQuerySync';
import { FinanceContext, createAccountingStore } from './store/accounting.store';
import { useAccountingActions } from './useAccountingActions';
import { AccountingView } from './ui/AccountingView';

export function AccountingController() {
  const { activeBranchId } = useOperationalContext();
  const { user, can } = useAuth();
  if (!can(PERMISSIONS.accountingView)) return <Alert>لا تملك صلاحية عرض الحسابات.</Alert>;
  if (!activeBranchId) return <Alert>اختر الفرع الذي تريد إدارة أمواله.</Alert>;
  return <BranchLedger key={user?.instituteId + '-' + activeBranchId} branch={activeBranchId}
    manager={user?.role === UserRole.INSTITUTE_ADMIN} />;
}

function BranchLedger({ branch, manager }: { branch: number; manager: boolean }) {
  const [store] = useState(() => {
    const person = typeof window === 'undefined' ? '' : new URLSearchParams(window.location.search).get('person') ?? '';
    return createAccountingStore(manager, person);
  });
  const { submit, evidence } = useAccountingActions(store, branch);
  useEffect(() => { store.setState({ evidence }); }, [store,evidence]);
  return <FinanceContext.Provider value={store}>
    <AccountingQuerySync branch={branch} />
    <AccountingView submit={submit} />
  </FinanceContext.Provider>;
}
