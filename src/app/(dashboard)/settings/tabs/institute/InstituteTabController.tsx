'use client';

import { useCallback, useEffect, useState } from 'react';
import { useStore } from 'zustand';
import { getApiErrorMessage, useInstituteProfileQuery, useUpdateInstituteProfileMutation } from '@/src/core/api';
import { PERMISSIONS, useAuth } from '@/src/core/auth';
import { createInstituteTabStore, InstituteTabContext, InstituteTabStore } from './store/institute-tab.store';
import { InstituteTabView } from './ui/InstituteTabView';
import { useUploadInstituteLogoMutation } from '@/src/core/api/institute-profile.api';
import { instituteDownloadPath } from '@/src/core/api/app-distribution.api';

function QuerySync({ store }: { store: InstituteTabStore }) {
  const syncProfile = useStore(store, (s) => s.syncProfile);
  const { data: profile, isLoading } = useInstituteProfileQuery();

  useEffect(() => {
    syncProfile(profile ?? null, isLoading);
  }, [profile, isLoading, syncProfile]);

  return null;
}

export function InstituteTabController() {
  const [store] = useState(createInstituteTabStore);
  const { can } = useAuth();
  const canManage = can(PERMISSIONS.settingsManage);
  const updateMutation = useUpdateInstituteProfileMutation();
  const logoMutation = useUploadInstituteLogoMutation();

  const copyDownloadLink = async () => {
    const code = store.getState().profile?.code;
    if (!code) return;
    try {
      await navigator.clipboard.writeText(new URL(instituteDownloadPath(code), window.location.origin).href);
      store.getState().setGeneralSuccess('تم نسخ رابط التنزيل');
    } catch {
      store.getState().setGeneralError('تعذر نسخ الرابط. افتح صفحة التنزيل وانسخ عنوانها.');
    }
  };

  const uploadLogo = async (file: File) => {
    if (store.getState().isSubmitting) return;
    store.getState().setIsSubmitting(true);
    try {
      const profile = await logoMutation.mutateAsync(file);
      store.setState({ profile });
      store.getState().setFormField('logoUrl', profile.logoUrl ?? '');
      store.getState().setGeneralSuccess('تم حفظ شعار المعهد');
    } catch (error) {
      store.getState().setGeneralError(getApiErrorMessage(error, 'تعذر رفع شعار المعهد'));
    } finally {
      store.getState().setIsSubmitting(false);
    }
  };

  const handleSave = useCallback(async () => {
    const { form } = store.getState();
    store.getState().setGeneralError(null);
    store.getState().setGeneralSuccess(null);

    let hasError = false;
    if (!form.name.trim()) {
      store.getState().setFieldError('name', 'يرجى إدخال اسم المعهد');
      hasError = true;
    }
    if (!form.phone.trim()) {
      store.getState().setFieldError('phone', 'يرجى إدخال رقم هاتف المعهد');
      hasError = true;
    }
    if (!form.timezone) {
      store.getState().setFieldError('timezone', 'يرجى اختيار المنطقة الزمنية');
      hasError = true;
    }

    if (hasError) return;

    store.getState().setIsSubmitting(true);
    try {
      await updateMutation.mutateAsync({
        logoUrl: form.logoUrl.trim(),
        primaryColor: form.primaryColor.trim(),
        secondaryColor: form.secondaryColor.trim(),
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        timezone: form.timezone,
      });
      store.getState().setGeneralSuccess('تم تحديث بيانات المعهد بنجاح');
    } catch (err: unknown) {
      const msg = getApiErrorMessage(err, 'حدث خطأ أثناء حفظ بيانات المعهد');
      store.getState().setGeneralError(msg);
    } finally {
      store.getState().setIsSubmitting(false);
    }
  }, [store, updateMutation]);

  return (
    <InstituteTabContext.Provider value={store}>
      <QuerySync store={store} />
      <InstituteTabView onSave={handleSave} onUploadLogo={uploadLogo} onCopyDownloadLink={copyDownloadLink} canManage={canManage} />
    </InstituteTabContext.Provider>
  );
}

