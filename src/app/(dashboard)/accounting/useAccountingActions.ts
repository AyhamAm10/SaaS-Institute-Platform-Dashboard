import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getApiErrorMessage } from '@/src/core/api';
import { financeFile, financeKey, saveFinance } from '@/src/core/api/accounting.api';
import { getActiveBranchId } from '@/src/core/context/operational-context';
import type { FinanceStore } from './store/accounting.store';
import { serialize } from './utils/command';

export function useAccountingActions(store: FinanceStore, branch: number) {
  const client = useQueryClient();
  const mutation = useMutation({ mutationFn: saveFinance, retry: false });
  const files = useMutation({mutationFn:financeFile,retry:false});
  const evidence = async (id:number,file?:File) => {
    if (store.getState().pending || branch !== getActiveBranchId()) return;
    store.setState({pending:true,fileError:''});
    try {
      await files.mutateAsync({id,file});
      if (file) await client.invalidateQueries({queryKey:financeKey});
    } catch (error) {
      store.setState({fileError:getApiErrorMessage(error,'تعذّر الوصول للمرفق')});
    } finally { store.setState({pending:false}); }
  };
  const submit = async () => {
    const { pending, draft, confirming } = store.getState();
    if (pending || !draft.kind || branch !== getActiveBranchId()) return;
    if (!confirming) { store.setState({ confirming: true }); return; }
    store.setState({ pending: true, error: '' });
    try {
      const saved = await mutation.mutateAsync(serialize(draft));
      store.setState({ success: 'تم الحفظ · رقم الحركة ' + saved.id, draft: {}, confirming: false,
        from: null, to: null, view: 'history', search: '' });
      await client.invalidateQueries({ queryKey: financeKey });
    } catch (error) {
      store.setState({ error: getApiErrorMessage(error, 'تعذّر حفظ الحركة'), confirming: false });
    } finally { store.setState({ pending: false }); }
  };
  return { submit, evidence };
}
