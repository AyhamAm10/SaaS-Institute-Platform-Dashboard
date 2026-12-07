'use client';

import { ColorInput, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconSchool } from '@tabler/icons-react';
import { AppButton, AppInput, AppSelect } from '@/src/components/controllers';
import { AppFilePicker } from '@/src/components/controllers/file-picker/AppFilePicker';
import { BrandMark } from '@/src/components/controllers/sidebar/ui/shared/SidebarBrand';
import { useInstitutesMirror } from '../store/useInstitutesMirror';
import { institutesLabels, TIMEZONE_OPTIONS } from '../static-data/institutes.data';
import { inputText } from '@/src/core/format';

/**
 * InstituteInfoFields
 *
 * Institute identity, login code, contact and branding fields
 * (shared by create and edit modes). ZERO useState — reads useInstitutesMirror.
 */
export function InstituteInfoFields() {
  const drawerMode = useInstitutesMirror('drawerMode');
  const form = useInstitutesMirror('form');
  const formErrors = useInstitutesMirror('formErrors');
  const setFormField = useInstitutesMirror('setFormField');
  const editingInstitute = useInstitutesMirror('editingInstitute');
  const isSubmitting = useInstitutesMirror('isSubmitting');

  const isEdit = drawerMode === 'edit';

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Group gap="xs">
          <IconSchool size={18} color="var(--mantine-color-primary-6)" />
          <Text fw={500} size="sm" c="primary">
            {institutesLabels.instituteSectionTitle}
          </Text>
        </Group>
        <Text size="xs" c="dimmed">
          {institutesLabels.instituteSectionDescription}
        </Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <AppInput
          label={institutesLabels.instituteName}
          placeholder={institutesLabels.instituteNamePlaceholder}
          value={form.name}
          onChange={(val) => setFormField('name', inputText(val))}
          error={formErrors['name']}
          required
        />

        <AppInput
          type="tel"
          label={institutesLabels.institutePhone}
          placeholder={institutesLabels.institutePhonePlaceholder}
          value={form.phone}
          onChange={(val) => setFormField('phone', inputText(val))}
          error={formErrors['phone']}
          required
        />
      </SimpleGrid>

      <AppInput
        label={isEdit ? institutesLabels.instituteCodeRequired : institutesLabels.instituteCode}
        description={isEdit ? institutesLabels.instituteCodeEditHint : undefined}
        placeholder={institutesLabels.instituteCodePlaceholder}
        value={form.code}
        onChange={(val) => setFormField('code', inputText(val))}
        error={formErrors['code']}
        required={isEdit}
      />

      <AppSelect
        label="نسخ التطبيقات على صفحة التنزيل"
        value={form.appDownloadTrack}
        data={[{ value: 'GENERAL', label: 'تطبيقات المعاهد العامة' }, { value: 'JEEL_AL_SALAM', label: 'تطبيقات جيل السلام' }]}
        disabled={isSubmitting}
        onChange={(value: string | null) => {
          if (value === 'GENERAL' || value === 'JEEL_AL_SALAM') setFormField('appDownloadTrack', value);
        }}
      />
      <AppSelect
        label={institutesLabels.instituteTimezone}
        description={institutesLabels.instituteTimezoneHint}
        data={TIMEZONE_OPTIONS}
        value={form.timezone}
        onChange={(val: string | null) => val && setFormField('timezone', val)}
        required
      />

      <AppInput
        label={institutesLabels.instituteAddress}
        placeholder={institutesLabels.instituteAddressPlaceholder}
        value={form.address}
        onChange={(val) => setFormField('address', inputText(val))}
        error={formErrors['address']}
        required
      />

      <Stack gap="xs">
        <Group>
          {editingInstitute && <BrandMark logoUrl={editingInstitute.logoUrl} code={editingInstitute.code} />}
          <AppFilePicker
            label={editingInstitute?.logoUrl ? 'استبدال شعار المعهد' : 'اختيار شعار المعهد'}
            accept="image/png,image/jpeg,image/webp"
            disabled={isSubmitting}
            onSelect={(file) => setFormField('logo', file)}
          />
          {form.logo && (
            <AppButton type="button" variant="ghost" disabled={isSubmitting} onClick={() => setFormField('logo', null)}>
              إزالة الاختيار
            </AppButton>
          )}
        </Group>
        <Text size="xs" c="dimmed" role="status">{form.logo?.name ?? 'PNG أو JPG أو WebP، حتى 5 ميغابايت'}</Text>
      </Stack>

      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
        <ColorInput
          label={institutesLabels.institutePrimaryColor}
          value={form.primaryColor}
          onChange={(val) => setFormField('primaryColor', inputText(val))}
          radius="md"
          size="sm"
          format="hex"
        />

        <ColorInput
          label={institutesLabels.instituteSecondaryColor}
          value={form.secondaryColor}
          onChange={(val) => setFormField('secondaryColor', inputText(val))}
          radius="md"
          size="sm"
          format="hex"
        />
      </SimpleGrid>
    </Stack>
  );
}
