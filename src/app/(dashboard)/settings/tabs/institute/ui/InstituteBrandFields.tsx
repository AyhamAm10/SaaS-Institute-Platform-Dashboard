import { Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { AppButton, AppInput } from '@/src/components/controllers';
import { AppFilePicker } from '@/src/components/controllers/file-picker/AppFilePicker';
import { BrandMark } from '@/src/components/controllers/sidebar/ui/shared/SidebarBrand';
import { instituteDownloadPath } from '@/src/core/api/app-distribution.api';
import { inputText } from '@/src/core/format';
import { platformBrand } from '@/src/theme/institute-brand';
import { useInstituteTabMirror } from '../store/useInstituteTabMirror';

interface Props {
  canManage: boolean;
  onUploadLogo: (file: File) => Promise<void>;
  onCopyDownloadLink: () => Promise<void>;
}

export function InstituteBrandFields({ canManage, onUploadLogo, onCopyDownloadLink }: Props) {
  const form = useInstituteTabMirror('form');
  const profile = useInstituteTabMirror('profile');
  const isPlatform = profile?.code === 'PLATFORM';
  const setField = useInstituteTabMirror('setFormField');
  const submitting = useInstituteTabMirror('isSubmitting');
  return (
    <Paper p="xl" radius="xl" withBorder>
      <Stack gap="lg">
        <Group justify="space-between">
          <Group>
            <BrandMark logoUrl={form.logoUrl} code={profile?.code} />
            <Title order={3} size="h4">{isPlatform ? 'هوية المنصة' : 'هوية المعهد'}</Title>
          </Group>
          {canManage && (
            <AppButton variant="outline" onClick={() => {
              setField('logoUrl', platformBrand.logoUrl);
              setField('primaryColor', platformBrand.primaryColor);
              setField('secondaryColor', platformBrand.secondaryColor);
            }}>استخدام هوية جيل السلام الحالية</AppButton>
          )}
        </Group>
        {canManage && (
          <Group>
            <AppFilePicker label="رفع صورة الشعار" accept="image/png,image/jpeg,image/webp"
              onSelect={(file) => void onUploadLogo(file)} disabled={submitting} />
          </Group>
        )}
        <SimpleGrid cols={{ base: 1, sm: 2 }}>
          <AppInput label="اللون الأساسي" placeholder={platformBrand.primaryColor} value={form.primaryColor} disabled={!canManage}
            onChange={(value) => setField('primaryColor', inputText(value))} />
          <AppInput label="اللون المميّز" placeholder={platformBrand.secondaryColor} value={form.secondaryColor} disabled={!canManage}
            onChange={(value) => setField('secondaryColor', inputText(value))} />
        </SimpleGrid>
        <Text size="sm" c="dimmed">
          {isPlatform
            ? 'تظهر هذه الهوية في لوحة تحكم المنصة بعد الحفظ.'
            : 'تظهر الهوية في لوحة التحكم وتطبيقي المعهد وصفحة التنزيل بعد حفظ التغييرات.'}
        </Text>
        {canManage && profile && !isPlatform && (
          <Group>
            <AppButton href={instituteDownloadPath(profile.code)}>صفحة تنزيل التطبيقات</AppButton>
            <AppButton variant="outline" onClick={() => void onCopyDownloadLink()}>نسخ رابط التنزيل</AppButton>
          </Group>
        )}
      </Stack>
    </Paper>
  );
}
