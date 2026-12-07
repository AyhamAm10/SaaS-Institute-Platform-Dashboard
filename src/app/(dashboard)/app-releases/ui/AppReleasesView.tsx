import { Alert, Paper, Progress, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { AppButton, AppInput, AppSelect } from '@/src/components/controllers';
import { AppFilePicker } from '@/src/components/controllers/file-picker/AppFilePicker';
import { inputText } from '@/src/core/format';
import { androidApps } from '@/src/core/api/app-distribution.api';
import { useAppReleasesMirror } from '../store/app-releases.store';
import { ReleaseHistory } from './ReleaseHistory';

export function AppReleasesView({ submit, retry }: { submit: () => Promise<void>; retry: () => void }) {
  const draft = useAppReleasesMirror('draft');
  const pending = useAppReleasesMirror('pending');
  const progress = useAppReleasesMirror('progress');
  const status = useAppReleasesMirror('status');
  const patch = useAppReleasesMirror('patchDraft');
  const general = draft.app.startsWith('institute-');
  const apps = general ? ['institute-parents', 'institute-teacher'] as const : ['parents', 'teacher'] as const;
  return (
    <Stack gap="xl">
      <Paper p="xl" radius="xl" withBorder>
        <form onSubmit={(event) => { event.preventDefault(); void submit(); }}>
          <Stack gap="lg">
            <Title order={1} size="h3">إصدارات تطبيقات أندرويد</Title>
            <AppSelect label="مسار النشر" value={general ? 'institutes' : 'salam'}
              data={[{ value: 'institutes', label: 'تطبيقات المعاهد' }, { value: 'salam', label: 'جيل السلام' }]}
              disabled={pending} onChange={(value: string | null) => {
                if (value === 'institutes' || value === 'salam') {
                  patch({ app: value === 'institutes' ? 'institute-parents' : 'parents', file: null });
                }
              }} />
            <SimpleGrid cols={{ base: 1, sm: 2 }}>
              <AppSelect label="التطبيق" value={draft.app} data={apps.map((value) => ({ value, label: androidApps[value] }))}
                disabled={pending} onChange={(value: string | null) => { if (value === apps[0] || value === apps[1]) patch({ app: value }); }} />
              <AppSelect label="سياسة التحديث" value={draft.policy} data={[{ value: 'optional', label: 'اختياري' }, { value: 'mandatory', label: 'إلزامي' }]}
                disabled={pending} onChange={(value: string | null) => { if (value === 'optional' || value === 'mandatory') patch({ policy: value }); }} />
              <AppInput label="الإصدار الظاهر" value={draft.version} placeholder="1.0.2" onChange={(value) => patch({ version: inputText(value) })} required disabled={pending} />
              <AppInput label="رقم البناء" inputMode="numeric" value={draft.versionCode} placeholder="3" onChange={(value) => patch({ versionCode: inputText(value) })} required disabled={pending} />
            </SimpleGrid>
            <AppInput label="ملاحظات الإصدار" value={draft.releaseNotes} onChange={(value) => patch({ releaseNotes: inputText(value) })} required disabled={pending} />
            <AppFilePicker label="اختر ملف التطبيق الموقّع (APK)" accept=".apk" disabled={pending}
              onSelect={(file) => patch({ file })} />
            {draft.file && <Text size="sm">{draft.file.name}</Text>}
            {pending && <><Progress value={progress} aria-label="تقدّم الرفع" /><Text size="sm">{progress < 100 ? `جارٍ الرفع (${progress}٪)` : 'جارٍ التحقق من الملف ونشره'}</Text></>}
            {status && <Alert color={status.error ? 'red' : 'teal'} role="status">{status.text}</Alert>}
            <AppButton type="submit" loading={pending}>رفع ونشر الإصدار</AppButton>
          </Stack>
        </form>
      </Paper>
      <ReleaseHistory retry={retry} />
    </Stack>
  );
}
