import { Metadata } from 'next';
import { RenderUi } from './render-ui';

export const metadata: Metadata = {
  title: 'الاختبارات | منصة إدارة المنظومة التعليمية',
  description: 'اختبارات الشعب وإدخال العلامات',
};

/** ExamsPage — Server Component entry point (role.md §9). */
export default function ExamsPage() {
  return <RenderUi />;
}
