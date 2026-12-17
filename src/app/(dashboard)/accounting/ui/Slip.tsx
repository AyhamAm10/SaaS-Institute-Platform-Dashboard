import { AppFilePicker } from '@/src/components/controllers/file-picker/AppFilePicker';
import { Divider, Group, Stack, Text } from '@mantine/core';
import { AppButton, AppModal } from '@/src/components/controllers';
import { useFinanceMirror as useM } from '../store/accounting.store';
import { accounts, actions, money } from '../static-data/finance';

export function Slip() {
  const s = useM('snapshot')!;
  const id = useM('slip');
  const pending = useM('pending');
  const evidence = useM('evidence');
  const failure = useM('fileError');
  const patch = useM('patch');
  const begin = useM('begin');
  const manager = useM('manager');
  const e = s.entries.find(row => row.id === id);
  if (!e) return null;
  const person = (n: number | null) => s.people.find(p => p.id === n)?.fullName ?? '#' + n;
  return <AppModal opened onClose={() => patch({ slip:null })}>
    <AppModal.Header><AppModal.Title>{actions[e.kind]} · سند {id}</AppModal.Title><AppModal.Close /></AppModal.Header>
    <AppModal.Content><Stack>
      <Text>{e.day} · الفرع {s.book?.branchId} · سجّلها {person(e.actor)}</Text>
      {e.person && <Text>{person(e.person)} · {e.period}</Text>}
      <Text>{e.category} {e.memo} {e.reference}</Text>
      {e.reversed && <Text c="red">تم عكس هذه الحركة</Text>}
      {e.reverses && <Text>عكس السند {e.reverses}</Text>}
      {e.kind === 'RUN' && <Text>عدد الرواتب المسجّلة {e.details.units}</Text>}
      {e.rate && <Text>سعر الدولار {e.rate} ل.س</Text>}
      {e.kind === 'COUNT' && <Text>المتوقع {e.details.units} · الفعلي {e.details.amount} {e.details.currency}</Text>}
      <Divider />
      {e.lines.map((l,i) => <Group key={i} justify="space-between">
        <Text>{s.wallets.find(w => w.id === l.wallet)?.label ?? accounts[l.account]}</Text>
        <Text dir="ltr" fw={600}>{money(l.amount,l.currency)}</Text>
      </Group>)}
      <Group>
        <AppFilePicker label="إرفاق فاتورة" accept=".pdf,.jpg,.jpeg,.png,.webp" disabled={pending}
          onSelect={file => evidence(e.id,file)} />
        {e.files.map((file,i) => <AppButton key={file} variant="outline" disabled={pending}
          onClick={() => evidence(file)}>تحميل المرفق {i+1}</AppButton>)}
      </Group>
      {failure && <Text c="red">{failure}</Text>}
      <Group justify="space-between"><Text>توقيع المسؤول</Text><Text>توقيع المستلم</Text></Group>
    </Stack></AppModal.Content>
    <AppModal.Footer><AppModal.FooterEnd>
      {manager && !!e.lines.length && !e.reversed && !e.reverses && !['TUITION','REFUND'].includes(e.kind) &&
        <AppButton variant="outline" onClick={() => begin('REVERSE',e.id)}>عكس الحركة</AppButton>}
      <AppButton onClick={() => window.print()}>طباعة السند</AppButton>
    </AppModal.FooterEnd>
    </AppModal.Footer>
  </AppModal>;
}
