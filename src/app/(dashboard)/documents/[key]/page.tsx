import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RenderUi } from '../../reports/[key]/render-ui';
import { isStudentDocument } from '../documents.data';

export const metadata: Metadata = { title: 'وثيقة طالب | منصة إدارة المنظومة التعليمية' };

export default async function DocumentPage({ params }: { params: Promise<{ key: string }> }) {
  if (!isStudentDocument((await params).key)) notFound();
  return <RenderUi />;
}
