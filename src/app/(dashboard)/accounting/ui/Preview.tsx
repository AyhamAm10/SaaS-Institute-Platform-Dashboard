import { Paper, Stack, Text } from '@mantine/core';
import { useFinanceMirror as useM } from '../store/accounting.store';
import { money, modes } from '../static-data/finance';
import { keys } from '../utils/command';

export function Preview() {
  const d = useM('draft');
  const s = useM('snapshot')!;
  const account = s.wallets.find(w => w.id === Number(d.wallet));
  const balance = account?.balances.find(b => b.currency === d.currency)?.amount;
  const person = Number(d.person);
  const own = s.statements.filter(p => p.person === person);
  const agreement = s.entries.find(e => e.kind === 'AGREEMENT' && e.person === person &&
    e.day.slice(0,7) <= d.period && e.day <= d.day && !e.reversed)?.details;
  const rate = Number(d.rate) || s.rate;
  const a = Number(d.amount);
  const mode = agreement?.mode;
  const price = agreement?.amount ?? 0;
  const units = Number(d.units || 0);
  const wage = ['LESSON','HOUR'].includes(mode ?? '') ? price * units :
    price + (['MIXED','PERCENT'].includes(mode ?? '') ? units * (agreement?.percent ?? 0) / 100 : 0);
  const preview = d.kind === 'EXCHANGE' && rate && a ? (d.currency === 'USD'
    ? money(Math.round(a * rate), 'SYP') : money(a / rate, 'USD')) : null;
  const showPerson = keys(d.kind).includes('person');
  if (!showPerson && !keys(d.kind).includes('wallet')) return null;
  return <Paper p="md" radius="md" withBorder><Stack gap={4}>
    {keys(d.kind).includes('wallet') && balance !== undefined &&
      <Text>الرصيد في {account?.label} حتى {s.to} · {money(balance,d.currency)}</Text>}
    {preview && <Text>المبلغ المتوقع استلامه · {preview}</Text>}
    {showPerson && own.map(p => <Text key={p.currency}>
      المتبقي للشهر · {money(p.months.find(m => m.month === d.period)?.due ?? 0,p.currency)}
      {' · '}سلفة غير مسوّاة · {money(p.advance,p.currency)}</Text>)}
    {d.kind === 'SALARY' && agreement && mode && mode !== 'MANUAL' &&
      <Text fw={600}>{modes[mode]} · المبلغ المتوقع {money(agreement.currency === 'SYP' ? Math.round(wage) : wage,agreement.currency)}</Text>}
  </Stack></Paper>;
}
