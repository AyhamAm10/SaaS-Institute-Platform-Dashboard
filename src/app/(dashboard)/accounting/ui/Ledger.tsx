import { Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { AppButton, AppDatePicker, AppInput, AppSelect, DataModuleController } from '@/src/components/controllers';
import { inputText } from '@/src/core/format';
import { useFinanceMirror as useM } from '../store/accounting.store';
import { options } from '../static-data/finance';
import { exportRows, rowsFor, views, type Row } from '../utils/rows';
import { Slip } from './Slip';

export function Ledger() {
  const s = useM('snapshot')!;
  const manager = useM('manager');
  const view = useM('view');
  const search = useM('search');
  const patch = useM('patch');
  const person = useM('person');
  const from = useM('from');
  const to = useM('to');
  const slip = useM('slip');
  const result = rowsFor(s,view,person);
  const rows = result.rows.filter(r => r.cells.join(' ').includes(search.trim()));
  const title = views[view as keyof typeof views];
  const columns = result.columns.map((label,i) => ({ key: String(i), title: label, exportValue: (r:Row) => r.cells[i], render: (r:Row) => r.cells[i] }));
  return <Stack>
    <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
      <AppSelect label="العرض" value={view} data={options(views).filter(v => manager || v.value !== 'branches')}
        onChange={(v: string | null) => patch({ view: v ?? 'history', search: '', person: '' })} />
      <AppDatePicker label="من" clearable value={from} onChange={v => patch({ from: v })} />
      <AppDatePicker label="حتى" clearable value={to} onChange={v => patch({ to: v })} />
      <AppInput label="بحث" value={search} onChange={e => patch({ search: inputText(e) })} />
      {['history','staff','salary','agreements','cash','journal'].includes(view) &&
        <AppSelect label="تصفية حسب الشخص" clearable searchable value={person || null}
          data={s.people.map(p => ({ value:String(p.id),label:p.fullName }))}
          onChange={(v:string|null) => patch({ person:v ?? '' })} />}
    </SimpleGrid>
    <Group justify="space-between">
      <Text size="sm" c="dimmed">{s.from} — {s.to} · {rows.length} سجل</Text>
      <Group gap="xs">
        <AppButton variant="outline" onClick={() => exportRows(result.columns,rows)}>تصدير CSV</AppButton>
        <AppButton variant="outline" onClick={() => window.print()}>طباعة / PDF</AppButton>
      </Group>
    </Group>
    {view === 'branches' && <Text size="sm">يشمل الفروع النشطة التي جُهّزت حساباتها. إجمالي مستقل لكل عملة.</Text>}
    {view === 'position' && <Text size="sm">القيم تراكمية. يُستخدم آخر سعر محدد لتقييم العملات، وعند غيابه تُعرض القيم التاريخية. المتبقي على الطلاب يظهر بشكل مستقل في الدخل والمصروف.</Text>}
    {view === 'summary' && <Text size="sm">تُحسب الرسوم عند قبضها والرواتب عند اعتمادها. المقبوض والمدفوع يصفان حركة المال، ويشملان التمويل والسلف.</Text>}
    <DataModuleController key={view} selectable title={title} data={rows} total={rows.length} keyExtractor={(r:Row) => r.id}
      columns={[...columns,{ key:'slip',title:'',render:(r:Row) => r.entry ?
        <AppButton variant="outline" onClick={() => patch({ slip:r.entry, fileError:'' })}>تفاصيل</AppButton> : null }]}
      emptyMessage="لا توجد حركات مطابقة">
      <DataModuleController.Header><DataModuleController.Title /></DataModuleController.Header>
      <DataModuleController.Content><DataModuleController.Table /></DataModuleController.Content>
      <DataModuleController.Footer />
    </DataModuleController>
    {slip && <Slip />}
  </Stack>;
}
