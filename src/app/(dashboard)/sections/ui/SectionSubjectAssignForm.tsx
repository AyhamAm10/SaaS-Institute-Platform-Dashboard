'use client';

import { Alert, Checkbox, Group, Stack, Text } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';
import { AppButton, AppDrawer, AppInput } from '@/src/components/controllers';
import { sectionDetailsLabels as labels } from '../static-data/sections.data';
import { inputText } from '@/src/core/format';

export interface SectionSubjectAssignFormProps {
  options: { id: number; name: string; teacher?: string; periods: string; legacy: boolean }[];
  selected: number[];
  saving: boolean;
  disabled: boolean;
  error: string | null;
  saved: boolean;
  onChange: (ids: number[]) => void;
  onPeriods: (id: number, value: string) => void;
  onSave: () => void;
}

export function SectionSubjectAssignForm({
  options, selected, saving, disabled, error, saved, onChange, onPeriods, onSave,
}: SectionSubjectAssignFormProps) {
  const ids = new Set(selected);
  const all = options.every(row => ids.has(row.id));
  return (
    <AppDrawer.Section title={labels.assignTitle} description={labels.selectionHint}>
      <Stack gap="md">
        {options.length === 0 ? <Text c="dimmed">{labels.noBranchSubjects}</Text> : (
          <>
            <Group justify="space-between">
              <Checkbox
                label={all ? labels.clearAll : labels.chooseAll}
                checked={all}
                indeterminate={!all && ids.size > 0}
                disabled={saving}
                onChange={() => onChange(all ? [] : options.map(row => row.id))}
              />
              <Text size="sm" c="dimmed">{labels.chosen} · {ids.size} / {options.length}</Text>
            </Group>
            <Stack gap="xs" mah="43vh" style={{ overflowY: 'auto' }}>
              {options.map(row => (
                <Group key={row.id} wrap="nowrap" gap="xs" align="center">
                <Checkbox.Card
                  style={{ flex: 1, minWidth: 0 }}
                  checked={ids.has(row.id)}
                  disabled={saving}
                  radius="lg"
                  p="sm"
                  type="button"
                  onClick={() => {
                    if (saving) return;
                    onChange(ids.has(row.id) ? selected.filter(id => id !== row.id) : [...selected, row.id]);
                  }}
                >
                  <Group wrap="nowrap">
                    <Checkbox.Indicator />
                    <Stack gap={2}>
                      <Text fw={500} size="sm">{row.name}</Text>
                      {(row.teacher || row.legacy) && (
                        <Text size="xs" c="dimmed">
                          {[row.teacher, row.legacy && labels.legacyLink].filter(Boolean).join(' · ')}
                        </Text>
                      )}
                    </Stack>
                  </Group>
                </Checkbox.Card>
                {ids.has(row.id) && (
                  <AppInput
                    type="number"
                    w={116}
                    label={labels.summaryPeriods}
                    value={row.periods}
                    min={1}
                    step={1}
                    disabled={saving}
                    error={Number.isInteger(Number(row.periods)) && Number(row.periods) > 0 && Number(row.periods) <= 2147483647
                      ? '' : labels.invalidPeriods}
                    onChange={(value: unknown) => onPeriods(row.id, inputText(value))}
                  />
                )}
                </Group>
              ))}
            </Stack>
            {error && <Alert color="red">{error}</Alert>}
            {saved && <Alert color="green">{labels.selectionSaved}</Alert>}
            <AppButton loading={saving} disabled={disabled} onClick={onSave} leftSection={<IconCheck size={16} />}>
              {labels.saveSelection}
            </AppButton>
          </>
        )}
      </Stack>
    </AppDrawer.Section>
  );
}
