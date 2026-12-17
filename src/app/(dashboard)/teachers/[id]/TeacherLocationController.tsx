'use client';

import { useEffect, useState } from 'react';
import { AspectRatio, Center, Loader, Stack, Text } from '@mantine/core';
import { IconMapPin } from '@tabler/icons-react';
import { AppButton, AppModal } from '@/src/components/controllers';
import { mapUrl, useTeacherLocation, useTrackingStatus } from '@/src/core/api/tracking.api';
import { useAuth } from '@/src/core/auth';

interface Props { teacherId: number; name: string; active: boolean }

export function TeacherLocationController({ teacherId, name, active }: Props) {
  const [open, setOpen] = useState(false);
  const scope = useAuth().user!.instituteId;
  const status = useTrackingStatus(scope, active);
  const enabled = active && status.data === true && !status.isError;
  return <>
    <AppButton variant="outline" disabled={!enabled} onClick={() => setOpen(true)}>
      <IconMapPin size={16} /> عرض الموقع
    </AppButton>
    {open && enabled && (
      <TeacherMap key={teacherId} teacherId={teacherId} name={name} scope={scope}
        close={() => setOpen(false)} disabled={() => { setOpen(false); void status.refetch(); }} />
    )}
  </>;
}

function TeacherMap({ teacherId, name, scope, close, disabled }: {
  teacherId: number; name: string; scope: number; close: () => void; disabled: () => void;
}) {
  const query = useTeacherLocation(scope, teacherId, true);
  useEffect(() => {
    if (query.data?.enabled === false) disabled();
  }, [query.data?.enabled, disabled]);
  const point = query.data?.point;
  return (
    <AppModal opened onClose={close} size="lg">
      <AppModal.Header>
        <AppModal.Icon icon={<IconMapPin size={22} />} />
        <AppModal.Title>موقع {name}</AppModal.Title>
        <AppModal.Close />
      </AppModal.Header>
      <AppModal.Content>
        {query.isLoading ? <Center p="xl"><Loader /></Center> :
          query.isError ? <AppButton onClick={() => void query.refetch()}>إعادة المحاولة</AppButton> :
          !query.data?.enabled ? <Text>الميزة متوقفة حالياً</Text> :
          !point ? <Text c="dimmed">لم يصل موقع بعد. يجب أن يفعّل المدرّس المشاركة من جهازه.</Text> :
          <Stack gap="sm">
            <AspectRatio ratio={1.5}>
              <iframe title={'موقع ' + name} src={mapUrl(point)} referrerPolicy="no-referrer"
                style={{ border: 0, borderRadius: 'var(--mantine-radius-md)' }} />
            </AspectRatio>
            <Text size="sm" c="dimmed">
              {query.dataUpdatedAt - point.capturedAt > 180000 ? 'آخر موقع معروف، قد يكون تغيّر منذ' : 'آخر تحديث'} {new Date(point.capturedAt).toLocaleString('ar')} · دقّة تقريبية ±{Math.ceil(point.accuracy)} م
            </Text>
          </Stack>}
      </AppModal.Content>
    </AppModal>
  );
}
