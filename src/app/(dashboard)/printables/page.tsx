import type { Metadata } from 'next';
import { RenderUi } from './render-ui';

export const metadata: Metadata = { title: 'المطبوعات | منصة إدارة المنظومة التعليمية' };

export default function PrintablesPage() {
  return <RenderUi />;
}
