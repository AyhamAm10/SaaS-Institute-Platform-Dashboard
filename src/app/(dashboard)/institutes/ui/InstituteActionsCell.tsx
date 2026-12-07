'use client';

import { Group } from '@mantine/core';
import { IconEdit, IconEye, IconTrash } from '@tabler/icons-react';
import { Institute } from '@/src/core/api';
import { AppIconButton } from '@/src/components/controllers/button';
import { institutesLabels } from '../static-data/institutes.data';

interface InstituteActionsCellProps {
  institute: Institute;
  onDetails: (institute: Institute) => void;
  onEdit: (institute: Institute) => void;
  onDelete: (institute: Institute) => void;
}

export function InstituteActionsCell({
  institute,
  onDetails,
  onEdit,
  onDelete,
}: InstituteActionsCellProps) {
  return (
    <Group gap="xs" justify="center" wrap="nowrap">
      <AppIconButton
        variant="ghost"
        size="sm"
        label={institutesLabels.detailsButton}
        onClick={() => onDetails(institute)}
      >
        <IconEye size={15} />
      </AppIconButton>
      {institute.code !== 'PLATFORM' && (
        <AppIconButton variant="danger" size="sm" label="حذف المعهد" onClick={() => onDelete(institute)}>
          <IconTrash size={15} />
        </AppIconButton>
      )}
      <AppIconButton
        variant="ghost"
        size="sm"
        label={institutesLabels.editButton}
        onClick={() => onEdit(institute)}
      >
        <IconEdit size={15} />
      </AppIconButton>
    </Group>
  );
}

