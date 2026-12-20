'use client';

import { Alert, Stack } from '@mantine/core';
import { IconAlertCircle, IconBook, IconCheck } from '@tabler/icons-react';
import { useAcademicBranchesQuery } from '@/src/core/api';
import { AppDrawer, AppInput, AppSelect } from '@/src/components/controllers';
import { useSubjectsMirror } from '../store/useSubjectsMirror';
import { subjectsLabels } from '../static-data/subjects.data';
import { inputText } from '@/src/core/format';
import { AppButton } from '@/src/components/controllers/button';

export interface SubjectDrawerProps {
  onSubmit: () => Promise<void>;
}

/**
 * SubjectDrawer
 *
 * Side drawer for adding or editing a Subject.
 * Strictly adheres to role.md.
 * ZERO useState hooks — all state and actions are subscribed via useSubjectsMirror.
 */
export function SubjectDrawer({ onSubmit }: SubjectDrawerProps) {
  const opened = useSubjectsMirror('drawerOpened');
  const drawerMode = useSubjectsMirror('drawerMode');
  const closeDrawer = useSubjectsMirror('closeDrawer');
  const form = useSubjectsMirror('form');
  const formErrors = useSubjectsMirror('formErrors');
  const generalError = useSubjectsMirror('generalError');
  const isSubmitting = useSubjectsMirror('isSubmitting');
  const setFormField = useSubjectsMirror('setFormField');
  const setGeneralError = useSubjectsMirror('setGeneralError');

  const success = useSubjectsMirror('generalSuccess');
  const { data: branches } = useAcademicBranchesQuery({ limit: 100 }, { enabled: opened });
  const isEdit = drawerMode === 'edit';
  const title = isEdit ? subjectsLabels.editTitle : subjectsLabels.createTitle;
  const description = isEdit ? subjectsLabels.editDescription : subjectsLabels.createDescription;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit();
  };

  return (
    <AppDrawer opened={opened} onClose={closeDrawer} size="md">
      <AppDrawer.Header>
        <AppDrawer.Icon icon={<IconBook size={22} />} color="primary" />
        <Stack gap={2} style={{ flex: 1, minWidth: 0 }}>
          <AppDrawer.Title>{title}</AppDrawer.Title>
          <AppDrawer.Description>{description}</AppDrawer.Description>
        </Stack>
      </AppDrawer.Header>

      <AppDrawer.Content>
        <form id="subject-form" onSubmit={handleSubmit}>
          <Stack gap="lg">
            {generalError && (
              <Alert
                icon={<IconAlertCircle size={16} />}
                color="red"
                variant="light"
                radius="md"
                withCloseButton
                onClose={() => setGeneralError(null)}
              >
                {generalError}
              </Alert>
            )}

            {success && !form.name && <Alert color="green" role="status">{success}</Alert>}
            <AppSelect
              label={subjectsLabels.branch}
              placeholder={subjectsLabels.pickBranch}
              data={(branches?.data ?? []).map(b => ({ value: String(b.id), label: b.name }))}
              value={form.academicBranchId || null}
              onChange={(value: string | null) => setFormField('academicBranchId', value ?? '')}
              error={formErrors.academicBranchId}
              searchable
              required
            />
            <AppInput
              label={subjectsLabels.fieldNameLabel}
              placeholder={subjectsLabels.fieldNamePlaceholder}
              value={form.name}
              onChange={(val) => setFormField('name', inputText(val))}
              error={formErrors['name']}
              required
            />
          </Stack>
        </form>
      </AppDrawer.Content>

      <AppDrawer.Footer>
        <AppDrawer.FooterEnd>
          <AppDrawer.Cancel>{subjectsLabels.cancel}</AppDrawer.Cancel>
          <AppButton type="submit" form="subject-form" loading={isSubmitting} leftSection={<IconCheck size={16} />}>
            {isEdit ? subjectsLabels.submitEdit : subjectsLabels.submitCreate}
          </AppButton>
        </AppDrawer.FooterEnd>
      </AppDrawer.Footer>
    </AppDrawer>
  );
}
