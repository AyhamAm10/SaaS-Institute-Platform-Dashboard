'use client';

import { Alert, Center, Loader, SimpleGrid, Stack } from '@mantine/core';
import { IconFileCertificate } from '@tabler/icons-react';
import { AppEmptyState, AppPageHeader } from '@/src/components/controllers';
import { useReportCatalogQuery } from '@/src/core/api';
import { ReportCard } from '../reports/ui/ReportCard';
import { isStudentDocument } from './documents.data';

export function DocumentsController() {
  const { data, isLoading, isError } = useReportCatalogQuery();
  const documents = (data ?? []).filter(item => isStudentDocument(item.key));
  return (
    <Stack gap="lg">
      <AppPageHeader
        icon={<IconFileCertificate size={22} />}
        title="الوثائق"
        description="اختر الوثيقة ثم حدّد الطالب لمعاينتها وطباعتها للسنة الدراسية المختارة."
      />
      {isLoading ? <Center py="xl"><Loader size="sm" /></Center> : isError ? (
        <Alert color="red">تعذّر تحميل الوثائق</Alert>
      ) : documents.length === 0 ? (
        <AppEmptyState icon={<IconFileCertificate size={26} />} title="لا توجد وثائق متاحة" />
      ) : (
        <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">
          {documents.map(report => (
            <ReportCard key={report.key} report={report} href={'/documents/' + report.key} />
          ))}
        </SimpleGrid>
      )}
    </Stack>
  );
}
