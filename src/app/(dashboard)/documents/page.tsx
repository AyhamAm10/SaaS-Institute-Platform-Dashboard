import type { Metadata } from 'next';
import { RenderUi } from './render-ui';

export const metadata: Metadata = { title: 'الوثائق | منصة إدارة المنظومة التعليمية' };

export default function DocumentsPage() {
  return <RenderUi />;
}
