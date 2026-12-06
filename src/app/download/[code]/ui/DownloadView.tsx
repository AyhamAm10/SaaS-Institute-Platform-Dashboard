import { Container, Group, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconDownload, IconExternalLink } from '@tabler/icons-react';
import { AppButton } from '@/src/components/controllers';
import { BrandMark } from '@/src/components/controllers/sidebar/ui/shared/SidebarBrand';
import { androidApps, publicApiUrl, type AndroidApp, type AppRelease, type PublicInstituteBrand } from '@/src/core/api/app-distribution.api';
import { AppThemeProvider } from '@/src/theme/AppThemeProvider';

export interface DownloadViewProps {
  brand: PublicInstituteBrand;
  parents: AppRelease | null;
  teacher: AppRelease | null;
}

function DownloadCard({ app, release, code }: { app: AndroidApp; release: AppRelease | null; code: string }) {
  const scheme = app === 'parents' ? 'institute' : 'techapp';
  return (
    <Paper p="xl" radius="xl" withBorder>
      <Stack gap="md">
        <Title order={2} size="h4">تطبيق {androidApps[app]}</Title>
        {release ? (
          <>
            <Text size="sm" c="dimmed">الإصدار {release.version} · {(release.size / (1024 * 1024)).toFixed(1)} م.ب</Text>
            <AppButton href={publicApiUrl(release.downloadPath)} leftSection={<IconDownload size={18} />}>تنزيل لأندرويد</AppButton>
            <AppButton href={`${scheme}://open-institute?code=${encodeURIComponent(code)}`} variant="outline" leftSection={<IconExternalLink size={18} />}>فتح التطبيق باسم المعهد</AppButton>
          </>
        ) : <Text size="sm" c="dimmed">لم يُنشر إصدار لهذا التطبيق بعد.</Text>}
      </Stack>
    </Paper>
  );
}

export function DownloadView({ brand, parents, teacher }: DownloadViewProps) {
  return (
    <AppThemeProvider brand={brand}>
      <Container size="md" py="xl" component="main">
        <Stack gap="xl">
          <Paper p="xl" radius="xl" withBorder>
            <Group gap="lg">
              <BrandMark size={72} logoUrl={brand.logoUrl} />
              <Stack gap="xs">
                <Title order={1}>{brand.name}</Title>
                <Text c="dimmed">تطبيقات المعهد لأجهزة أندرويد</Text>
                <Text size="sm">كود المعهد <bdi>{brand.code}</bdi></Text>
              </Stack>
            </Group>
          </Paper>
          <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="lg">
            <DownloadCard app="parents" release={parents} code={brand.code} />
            <DownloadCard app="teacher" release={teacher} code={brand.code} />
          </SimpleGrid>
          <Text size="sm" c="dimmed">بعد التثبيت، ارجع إلى هذه الصفحة واضغط «فتح التطبيق باسم المعهد». يمكنك أيضًا إدخال كود المعهد عند تسجيل الدخول.</Text>
        </Stack>
      </Container>
    </AppThemeProvider>
  );
}
