'use client';

import { Center, Loader, Alert } from '@mantine/core';
import {
  getApiErrorMessage, useBranchSubjectsQuery, useSectionSubjectsQuery, useSetSectionSubjectsMutation,
} from '@/src/core/api';
import { useSectionsMirror } from './store/useSectionsMirror';
import { sectionDetailsLabels as labels } from './static-data/sections.data';
import { SectionSubjectAssignForm } from './ui/SectionSubjectAssignForm';

interface Props { sectionId: number; academicBranchId: number }

export function SectionSubjectSelectionController({ sectionId, academicBranchId }: Props) {
  const subjects = useBranchSubjectsQuery(academicBranchId);
  // SectionsQuerySync owns this query; observe its cache without a second fetch.
  const plan = useSectionSubjectsQuery(sectionId, { enabled: false });
  const save = useSetSectionSubjectsMutation();
  const draft = useSectionsMirror('subjectSelection');
  const periodDraft = useSectionsMirror('periodDraft');
  const setPeriods = useSectionsMirror('setPeriodDraft');
  const setDraft = useSectionsMirror('setSubjectSelection');

  if (subjects.isError || plan.isError) return <Alert color="red">{labels.loadFailed}</Alert>;
  if (!subjects.data || !plan.data) return <Center><Loader size="sm" /></Center>;

  const assigned = new Map(plan.data.map(row => [row.subjectId, row]));
  const catalog = new Map(subjects.data.map(row => [row.id, row.name]));
  const legacy = plan.data.filter(row => !catalog.has(row.subjectId));
  const options = [
    ...subjects.data.map(({ id, name }) => ({ id, name, legacy: false })),
    ...legacy.map(row => ({ id: row.subjectId, name: row.subject.name, legacy: true })),
  ].map(row => {
    const link = assigned.get(row.id);
    return { ...row, teacher: link?.teacher?.user.fullName, periods: periodDraft[row.id] ?? String(link?.weeklyPeriods ?? 2) };
  });
  const selected = draft ?? [...assigned.keys()];
  const periods = selected.map(subjectId => ({
    subjectId,
    weeklyPeriods: Number(periodDraft[subjectId] ?? assigned.get(subjectId)?.weeklyPeriods ?? 2),
  }));
  const invalid = periods.some(({ weeklyPeriods: n }) => !Number.isInteger(n) || n < 1 || n > 2147483647);
  const changed = periods.filter(item => item.weeklyPeriods !== assigned.get(item.subjectId)?.weeklyPeriods);
  const dirty = changed.length > 0 || selected.length !== assigned.size || selected.some(id => !assigned.has(id));
  return (
    <SectionSubjectAssignForm
      options={options}
      selected={selected}
      saving={save.isPending}
      disabled={invalid || !dirty || plan.isFetching || subjects.isFetching}
      error={save.isError ? getApiErrorMessage(save.error, labels.selectionFailed) : null}
      saved={save.isSuccess && !dirty}
      onChange={ids => { save.reset(); setDraft(ids); }}
      onPeriods={(id, value) => {
        save.reset();
        setPeriods({ ...periodDraft, [id]: value });
      }}
      onSave={() => save.mutate({ sectionId, subjectIds: selected, periods: changed }, {
        onSuccess: () => { setDraft(null); setPeriods({}); },
      })}
    />
  );
}
