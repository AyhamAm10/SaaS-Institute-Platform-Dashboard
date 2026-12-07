import { Alert } from '@mantine/core';
import { AppButton, DataModuleController } from '@/src/components/controllers';
import { androidApps, type AppReleaseHistory } from '@/src/core/api/app-distribution.api';
import { useAppReleasesMirror } from '../store/app-releases.store';

const columns = [
  { key: 'app', title: 'التطبيق', render: (row: AppReleaseHistory) => androidApps[row.app] },
  { key: 'version', title: 'الإصدار', render: (row: AppReleaseHistory) => `${row.version} (${row.versionCode})` },
  { key: 'state', title: 'الحالة', render: (row: AppReleaseHistory) => row.active ? 'نشط' : 'سابق' },
  { key: 'policy', title: 'السياسة', render: (row: AppReleaseHistory) => row.mandatory ? 'إلزامي' : 'اختياري' },
  { key: 'date', title: 'تاريخ النشر', render: (row: AppReleaseHistory) => new Date(row.publishedAt).toLocaleDateString('ar') },
  { key: 'size', title: 'الحجم', render: (row: AppReleaseHistory) => `${(row.size / 1048576).toFixed(1)} م.ب` },
  { key: 'downloads', title: 'التنزيلات', render: (row: AppReleaseHistory) => row.downloads },
  { key: 'releaseNotes', title: 'الملاحظات', render: (row: AppReleaseHistory) => row.releaseNotes },
];

export function ReleaseHistory({ retry }: { retry: () => void }) {
  const { app } = useAppReleasesMirror('draft');
  const data = useAppReleasesMirror('rows').filter((row) => row.app.startsWith('institute-') === app.startsWith('institute-'));
  const isLoading = useAppReleasesMirror('loading');
  const error = useAppReleasesMirror('historyError');
  if (error) return <Alert color="red">{error} <AppButton onClick={retry}>إعادة المحاولة</AppButton></Alert>;

  return (
    <DataModuleController title="سجل الإصدارات" data={data} columns={columns} total={data.length}
      isLoading={isLoading} keyExtractor={(row) => row.id} emptyMessage="لا توجد إصدارات منشورة">
      <DataModuleController.Header><DataModuleController.Title /></DataModuleController.Header>
      <DataModuleController.Content><DataModuleController.Table /></DataModuleController.Content>
    </DataModuleController>
  );
}
