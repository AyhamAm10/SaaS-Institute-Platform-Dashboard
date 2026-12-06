'use client';

import { Box, Group, Image, Stack, Text, rem } from '@mantine/core';
import { useAuth } from '@/src/core/auth';
import { useActiveContextLabels } from '../../../layout/useActiveContextLabels';
import { instituteLogoUrl } from '@/src/theme/institute-brand';

export const BRAND_LOGO_SRC = '/brand/logo-mark.png';

export interface BrandMarkProps {
  size?: number;
  logoUrl?: string | null;
  code?: string;
}

/** Institute logo mark on its native black tile, with a soft orange glow. */
export function BrandMark({ size = 44, logoUrl, code }: BrandMarkProps) {
  const logo = instituteLogoUrl(logoUrl, code);
  return (
    <Box
      style={{
        width: rem(size),
        height: rem(size),
        flexShrink: 0,
        borderRadius: rem(Math.round(size * 0.3)),
        overflow: 'hidden',
        backgroundColor: '#000000',
        boxShadow:
          '0 10px 20px -8px rgba(20, 20, 22, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.12)',
      }}
    >
      <Image src={logo} fallbackSrc={BRAND_LOGO_SRC} alt="شعار المعهد" w="100%" h="100%" fit={logoUrl ? 'contain' : 'cover'} />
    </Box>
  );
}

export interface SidebarBrandProps {
  compact?: boolean;
}

/** Logo + institute name + active branch. `compact` renders the mark only. */
export function SidebarBrand({ compact }: SidebarBrandProps) {
  const { user } = useAuth();
  // Same source as the header pills: they can never disagree
  const { branchName } = useActiveContextLabels();
  const branchLabel = user?.role === 'SUPER_ADMIN' ? 'المدير العام' : branchName;

  if (compact) {
    return (
      <Group justify="center">
        <BrandMark size={44} logoUrl={user?.institute?.logoUrl} code={user?.institute?.code} />
      </Group>
    );
  }

  return (
    <Group gap="sm" wrap="nowrap" px={4}>
      <BrandMark size={46} logoUrl={user?.institute?.logoUrl} code={user?.institute?.code} />
      <Stack gap={2} style={{ minWidth: 0 }}>
        <Text fw={600} size="sm" c="var(--app-text-primary)" truncate>
          {user?.institute?.name || 'معهد جيل السلام'}
        </Text>
        <Group gap={6} wrap="nowrap">
          <Box
            style={{
              width: rem(6),
              height: rem(6),
              borderRadius: '50%',
              backgroundColor: 'var(--app-brand-accent)',
              boxShadow: '0 0 8px var(--app-brand-accent)',
              flexShrink: 0,
            }}
          />
          <Text size="xs" fw={400} c="var(--app-text-muted)" truncate>
            {branchLabel}
          </Text>
        </Group>
      </Stack>
    </Group>
  );
}
