'use client';

import { useCallback } from 'react';
import {
  getApiErrorMessage as getErrorMessage,
  useCreateAcademicBranchMutation,
  useDeleteAcademicBranchMutation,
} from '@/src/core/api';
import { SectionsStore } from './store/sections.store';

/** Academic-branch mutations. Controller-level hook (role.md §3). */
export function useSectionCatalogActions(store: SectionsStore) {
  const createBranchMutation = useCreateAcademicBranchMutation();
  const deleteBranchMutation = useDeleteAcademicBranchMutation();

  // ── Branch Create Handler ──
  const handleBranchCreate = useCallback(async () => {
    const { branchForm } = store.getState();
    store.getState().setBranchError(null);
    store.getState().setBranchSuccess(null);

    if (!branchForm.name.trim()) {
      store.getState().setBranchError('يرجى كتابة اسم الفرع الأكاديمي');
      return;
    }

    store.getState().setBranchSubmitting(true);
    try {
      await createBranchMutation.mutateAsync({
        name: branchForm.name.trim(),
        description: branchForm.description.trim() || undefined,
      });
      store.getState().resetBranchForm();
      store.getState().setBranchSuccess('تمت إضافة الفرع الأكاديمي بنجاح');
    } catch (err: unknown) {
      store.getState().setBranchError(getErrorMessage(err, 'حدث خطأ أثناء إنشاء الفرع الأكاديمي'));
    } finally {
      store.getState().setBranchSubmitting(false);
    }
  }, [store, createBranchMutation]);

  // ── Branch Delete Handler ──
  const handleBranchDelete = useCallback(
    async (branchId: number, branchName: string) => {
      store.getState().setBranchError(null);
      store.getState().setBranchSuccess(null);
      store.getState().setBranchSubmitting(true);
      try {
        await deleteBranchMutation.mutateAsync(branchId);
        store.getState().setBranchSuccess(`تم حذف الفرع الأكاديمي "${branchName}" بنجاح`);
      } catch (err: unknown) {
        store.getState().setBranchError(getErrorMessage(err, 'حدث خطأ أثناء حذف الفرع الأكاديمي'));
      } finally {
        store.getState().setBranchSubmitting(false);
      }
    },
    [store, deleteBranchMutation],
  );

  return { handleBranchCreate, handleBranchDelete };
}
