import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DeleteConfirmationModal } from '@/src/components/controllers/modal/ModalFactory';
import { deleteInstitute, INSTITUTES_QUERY_KEYS } from '@/src/core/api/institutes.api';
import { getApiErrorMessage } from '@/src/core/api';
import { useInstitutesMirror } from './store/useInstitutesMirror';
import { useInstitutesStore } from './store/institutes.store';

export function InstituteDeleteController() {
  const institute = useInstitutesMirror('deletingInstitute');
  const store = useInstitutesStore();
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: deleteInstitute,
    onSuccess: async (_, id) => {
      const state = store.getState();
      state.setDeletingInstitute(null);
      if (state.page > 1 && state.data.length === 1) state.setPage(state.page - 1);
      queryClient.removeQueries({ queryKey: INSTITUTES_QUERY_KEYS.detail(id) });
      await queryClient.invalidateQueries({ queryKey: INSTITUTES_QUERY_KEYS.all });
    },
  });

  return (
    <DeleteConfirmationModal
      opened={Boolean(institute)}
      title="حذف المعهد"
      itemName={institute?.name}
      description="سيُحذف المعهد وحسابات مديريه وإعداداته نهائيًا."
      warningMessage={mutation.error ? getApiErrorMessage(mutation.error, 'تعذر حذف المعهد') : undefined}
      isLoading={mutation.isPending}
      onClose={() => {
        if (mutation.isPending) return;
        mutation.reset();
        store.getState().setDeletingInstitute(null);
      }}
      onConfirm={() => {
        if (institute && !mutation.isPending) mutation.mutate(institute.id);
      }}
    />
  );
}
