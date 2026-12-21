'use client';

import { useStudentsMirror } from '../store/useStudentsMirror';
import Link from 'next/link';
import { Group, Menu } from '@mantine/core';
import { IconCash, IconDotsVertical, IconEdit, IconSchool, IconTrash } from '@tabler/icons-react';
import { Student } from '@/src/core/api';
import { AppIconButton } from '@/src/components/controllers/button';
import { studentsLabels } from '../static-data/students.data';
import type { StudentsAccess } from './StudentsTable';

interface StudentsActionsCellProps {
  student: Student;
  access: StudentsAccess;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
  onFinance: (student: Student) => void;
}

export function StudentsActionsCell({
  student,
  access,
  onEdit,
  onDelete,
  onFinance,
}: StudentsActionsCellProps) {
  const openEnrollment = useStudentsMirror('openEnrollment');
  return (
    <Group justify="center" onClick={event => event.stopPropagation()}>
      <Menu shadow="md" width={190} position="bottom-end" radius="md">
        <Menu.Target>
          <AppIconButton variant="ghost" size="sm" label={studentsLabels.tableActions} withTooltip={false}>
            <IconDotsVertical size={16} />
          </AppIconButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Item component={Link} href={'/reports?studentId='+student.id}>تقارير الطالب</Menu.Item>
          <Menu.Item component={Link} href={'/documents?studentId='+student.id}>وثائق الطالب</Menu.Item>
          <Menu.Item component={Link} href={'/printables?studentId='+student.id}>مطبوعات الطالب</Menu.Item>
          {access.canManage && (
            <Menu.Item leftSection={<IconSchool size={16} />} onClick={() => openEnrollment(student)}>
              {studentsLabels.assignSection}
            </Menu.Item>
          )}
          {access.canSeeFees && (
            <Menu.Item leftSection={<IconCash size={16} />} onClick={() => onFinance(student)}>
              {studentsLabels.financeButton}
            </Menu.Item>
          )}
          {access.canManage && (
            <Menu.Item leftSection={<IconEdit size={16} />} onClick={() => onEdit(student)}>
              {studentsLabels.editButton}
            </Menu.Item>
          )}
          {access.canManage && access.canDelete && (
            <>
              <Menu.Divider />
              <Menu.Item color="red" leftSection={<IconTrash size={16} />} onClick={() => onDelete(student)}>
                {studentsLabels.deleteButton}
              </Menu.Item>
            </>
          )}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
