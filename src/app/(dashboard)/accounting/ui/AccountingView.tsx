import { Alert, Group, Loader, Paper, SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { IconArrowsExchange, IconArrowDownLeft, IconArrowUpRight, IconWallet } from '@tabler/icons-react';
import { AppButton, AppSelect } from '@/src/components/controllers';
import { useFinanceMirror as useM } from '../store/accounting.store';
import { actions, groups, money, restricted } from '../static-data/finance';
import { Ledger } from './Ledger';
import { OperationForm } from './OperationForm';

export function AccountingView({ submit }: { submit: () => void }) {
  const snapshot = useM('snapshot');
  const loading = useM('loading');
  const error = useM('error');
  const success = useM('success');
  const begin = useM('begin');
  const manager = useM('manager');
  const draft = useM('draft');
  const book = snapshot?.book;
  return <Stack gap="lg">
    <Group justify="space-between">
      <div><Title order={2}>أموال الفرع</Title>
        <Text c="dimmed" size="sm">تابع ما دخل وما خرج، واعرف المتبقي لكل شخص.</Text></div>
      {book && <Group gap="xs">
        <AppButton onClick={() => begin('INCOME')}><IconArrowDownLeft size={17} /> دخل</AppButton>
        <AppButton variant="outline" onClick={() => begin('EXPENSE')}><IconArrowUpRight size={17} /> خرج</AppButton>
        <AppButton variant="outline" onClick={() => begin('TRANSFER')}><IconArrowsExchange size={17} /> تحويل</AppButton>
      </Group>}
    </Group>
    {loading && <Loader />}
    {error && !draft.kind && <Alert color="red">{error}</Alert>}
    {success && <Alert color="teal">{success}</Alert>}
    {!snapshot && !loading && !error && <Alert>المحاسبة متوقفة لهذا المعهد. يمكن للمشرف العام تفعيلها من ميزات المعهد.</Alert>}
    {snapshot && !book && <Paper withBorder p="xl" radius="lg"><Stack align="flex-start">
      <IconWallet size={32} /><Title order={3}>ابدأ من الرصيد الموجود فعلاً</Title>
      <Text>اختر تاريخ البداية ثم سجّل رصيد كل حساب. دفعات الطلاب السابقة تبقى في سجلاتها.</Text>
      {manager ? <AppButton onClick={() => begin('SETUP')}>تجهيز حسابات الفرع</AppButton>
        : <Text>يستطيع مدير المعهد تجهيز الحسابات.</Text>}
    </Stack></Paper>}
    {snapshot && book && <>
      <Group justify="space-between">
        <Text fw={700}>الأرصدة حتى {snapshot.to}</Text>
        <Text size="sm" c="dimmed">الدولار · {snapshot.rate ? money(snapshot.rate, 'SYP') : 'غير محدد'}
          {book.closedThrough && ' · مغلق حتى ' + book.closedThrough}</Text>
      </Group>
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }}>
        {snapshot.wallets.map(w => <Paper key={w.id} p="lg" radius="lg" withBorder>
          <Group justify="space-between"><Text fw={600}>{w.label}</Text><IconWallet size={20} /></Group>
          {w.balances.map(b => <Text key={b.currency} size="xl" fw={700} mt="xs" dir="ltr" ta="right">
            {money(b.amount, b.currency)}</Text>)}
        </Paper>)}
      </SimpleGrid>
      {snapshot.entries.some(e => e.pending) && <Alert color="orange">هناك دفعات أثناء توقف المحاسبة. راجع «مطابقة دفعة» قبل الإغلاق.</Alert>}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
        {Object.entries(groups).map(([label, kinds]) => <AppSelect key={label} label={label}
          placeholder="اختر عملية" value={null} data={kinds.filter(k => manager || !restricted.includes(k))
            .map(value => ({ value, label: actions[value] }))}
          onChange={(v: string | null) => { if (v) begin(v); }} />)}
      </SimpleGrid>
      {(snapshot.from !== book.startsOn || snapshot.to !== snapshot.today) &&
        <Text c="dimmed" size="sm">المبالغ المعروضة تخص الفترة المختارة. يُراجع الرصيد الفعلي عند الحفظ.</Text>}
      <Ledger />
    </>}
    {snapshot && draft.kind && <OperationForm submit={submit} />}
  </Stack>;
}
