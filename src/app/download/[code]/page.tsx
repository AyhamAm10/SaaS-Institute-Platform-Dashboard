import type { Metadata } from 'next';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import { publicApiUrl, type AppRelease, type PublicInstituteBrand } from '@/src/core/api/app-distribution.api';
import { RenderUi } from './render-ui';

const loadBrand = cache(async (code: string): Promise<PublicInstituteBrand | null> => {
  if (!/^[a-z0-9-]{3,20}$/i.test(code)) return null;
  const response = await fetch(publicApiUrl(`/institute/branding/${encodeURIComponent(code)}`), { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Public branding unavailable');
  return response.json();
});

export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const brand = await loadBrand(code);
  return { title: brand ? `${brand.name} | تنزيل التطبيقات` : 'تنزيل تطبيقات المعهد' };
}

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const brand = await loadBrand(code);
  if (!brand) notFound();
  const salamCode = process.env.JEEL_SALAM_INSTITUTE_CODE?.trim().toUpperCase();
  const prefix = brand.code.toUpperCase() === salamCode ? '' : 'institute-';
  const [parentsResponse, teacherResponse] = await Promise.all([
    fetch(publicApiUrl("/app-releases/active?app=" + prefix + "parents"), { cache: 'no-store' }),
    fetch(publicApiUrl("/app-releases/active?app=" + prefix + "teacher"), { cache: 'no-store' }),
  ]);
  if (!parentsResponse.ok || !teacherResponse.ok) throw new Error('Public app distribution unavailable');

  const [parents, teacher]: [{ release: AppRelease | null }, { release: AppRelease | null }] = await Promise.all([
    parentsResponse.json(), teacherResponse.json(),
  ]);
  return <RenderUi brand={brand} parents={parents.release} teacher={teacher.release} />;
}
