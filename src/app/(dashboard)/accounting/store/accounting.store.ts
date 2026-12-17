import { createContext, useContext } from 'react';
import { useStore } from 'zustand';
import { createControllerStore } from '@/src/core/mirror';
import type { AccountingState } from '../state/accounting.state';

export function createAccountingStore(manager: boolean, person: string) {
  return createControllerStore<AccountingState>((set, get) => ({
    evidence: () => undefined, fileError:'',
    manager, person, snapshot: null, pending: false, loading: true, error: '', success: '',
    draft: {}, from: null, to: null, view: person ? 'staff' : 'history', search: '',
    confirming: false, slip: null,
    patch: values => set(values),
    change: (key, value) => set(s => ({
      draft: { ...s.draft, [key]: value, ticket: crypto.randomUUID() },
      error: '', confirming: false,
    })),
    begin: (kind, source) => {
      const { snapshot, person } = get();
      const day = ['OPENING','OLD_DUE','OLD_ADVANCE'].includes(kind) ? snapshot?.book?.startsOn : snapshot?.today;
      set({ error: '', success: '', confirming: false, slip: null, draft: kind ? {
        kind, ticket: crypto.randomUUID(), day: day ?? '', period: day?.slice(0,7) ?? '',
        person, currency: snapshot?.book?.base ?? 'SYP', mode: 'MONTH', method: 'CASH',
        source: source ? String(source) : '', wallet: String(snapshot?.wallets[0]?.id ?? ''),
      } : {} });
    },
  }));
}
export type FinanceStore = ReturnType<typeof createAccountingStore>;
export const FinanceContext = createContext<FinanceStore | null>(null);
export function useFinanceMirror<K extends keyof AccountingState>(key: K): AccountingState[K] {
  const store = useContext(FinanceContext);
  if (!store) throw new Error('FinanceContext required');
  return useStore(store, s => s[key]);
}
