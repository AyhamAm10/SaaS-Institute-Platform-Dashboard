import type { MantineColorsTuple } from '@mantine/core';
import { brandOrangeColor, inkColor } from './colors';
import { API_BASE_URL } from '@/src/core/api/client';

export interface InstituteBrand {
  code?: string;
  name?: string;
  logoUrl?: string | null;
  primaryColor?: string | null;
  secondaryColor?: string | null;
}

export const platformBrand = { logoUrl: '/brand/logo-mark.png', primaryColor: inkColor[6], secondaryColor: brandOrangeColor[6] };
const HEX = /^#[0-9a-f]{6}$/i;

export function instituteLogoUrl(logo: string | null | undefined, code?: string): string {
  if (logo?.startsWith('https://')) return logo;
  const uploaded = /^\/files\/institute-logo\/([a-f0-9-]{36}\.(?:png|jpg|webp))$/.exec(logo ?? '')?.[1];
  const endpoint = uploaded && code ? `/institute/branding/${encodeURIComponent(code)}/logo?v=${uploaded}` : logo;
  if (endpoint && /^\/institute\/branding\/[A-Z0-9-]{3,20}\/logo(?:\?v=[a-f0-9-]{36}\.(?:png|jpg|webp))?$/i.test(endpoint)) {
    return `${API_BASE_URL.replace(/\/$/, '')}${endpoint}`;
  }
  return platformBrand.logoUrl;
}

export function resolvedBrand(brand?: InstituteBrand | null) {
  const legacy = brand?.primaryColor?.toLowerCase() === '#1a73e8' && brand.secondaryColor?.toLowerCase() === '#34a853';
  return {
    ...platformBrand,
    logoUrl: instituteLogoUrl(brand?.logoUrl, brand?.code),
    primaryColor: !legacy && brand?.primaryColor && HEX.test(brand.primaryColor) ? brand.primaryColor : platformBrand.primaryColor,
    secondaryColor: !legacy && brand?.secondaryColor && HEX.test(brand.secondaryColor) ? brand.secondaryColor : platformBrand.secondaryColor,
  };
}

export function mix(color: string, end: string, ratio: number): string {
  return '#' + [1, 3, 5].map((i) => Math.round(
    parseInt(color.slice(i, i + 2), 16) * (1 - ratio) + parseInt(end.slice(i, i + 2), 16) * ratio,
  ).toString(16).padStart(2, '0')).join('');
}

function luminance(color: string) {
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
    .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
}

export function foreground(background: string) {
  return luminance(background) > 0.179 ? '#000000' : '#FFFFFF';
}

export function shades(color: string): MantineColorsTuple {
  const light = (ratio: number) => mix(color, '#FFFFFF', ratio);
  const dark = (ratio: number) => mix(color, '#000000', ratio);
  return [light(0.94), light(0.85), light(0.68), light(0.48), light(0.30), light(0.15), color, dark(0.13), dark(0.40), dark(0.62)];
}
