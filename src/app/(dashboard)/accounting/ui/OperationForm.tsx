import { Alert, SimpleGrid, Stack, Text } from '@mantine/core';
import { AppButton, AppDatePicker, AppInput, AppModal, AppSelect } from '@/src/components/controllers';
import { inputText } from '@/src/core/format';
import { useFinanceMirror as useM } from '../store/accounting.store';
import { actions, currencies, hints, methods, modes, money, options } from '../static-data/finance';
import { keys } from '../utils/command';
import { Preview } from './Preview';

export function OperationForm({ submit }: { submit: () => void }) {
  const s = useM('snapshot')!;
  const d = useM('draft');
  const change = useM('change');
  const begin = useM('begin');
  const busy = useM('pending');
  const error = useM('error');
  const confirming = useM('confirming');
  const close = () => { if (!busy) begin(''); };
  const kind = d.kind;
  const agreement = s.entries.find(e => e.kind === 'AGREEMENT' && e.person === Number(d.person) &&
    e.day.slice(0,7) <= d.period && e.day <= d.day && !e.reversed);
  const mode = agreement?.details.mode;
  const automatic = kind === 'SALARY' && mode && mode !== 'MANUAL';
  const wallets = s.wallets.map(w => ({ value: String(w.id), label: w.label }));
  const sources = s.entries.filter(e => {
    if (kind === 'SYNC') return e.pending;
    if (kind === 'APPROVE') return ['REQUEST','RECURRING'].includes(e.kind) &&
      !s.entries.some(a => a.kind === 'APPROVE' && !a.reversed && a.details.source === e.id &&
        (e.kind === 'REQUEST' || a.day.startsWith(d.day.slice(0,7))));
    return !e.reverses && !e.reversed && e.lines.length && !['TUITION','REFUND'].includes(e.kind);
  });
  const source = sources.find(e => e.id === Number(d.source));
  const choices: Record<string, {value:string; label:string}[]> = {
    section: [{value:'all',label:'عام للفرع'},...s.sections.map(c => ({value:String(c.id),label:c.name + ' · #' + c.id}))],
    currency: options(currencies), mode: options(modes), method: options(methods),
    wallet: wallets, target: wallets, person: s.people.map(p => ({ value: String(p.id), label: p.fullName })),
    source: sources.map(e => ({ value: String(e.id), label: '#' + e.id + ' · ' + actions[e.kind] +
      ' · ' + e.day + ' · ' + e.category + ' ' + money(e.details.amount ?? 0, e.details.currency) })),
  };
  const labels: Record<string,string> = {
    section: 'الشعبة (اختياري)', category: ['SETUP','WALLET'].includes(kind) ? 'اسم الحساب' : 'التصنيف أو اسم الجهة',
    wallet: 'الحساب', target: 'إلى حساب', currency: kind === 'SETUP' ? 'عملة التقارير' : 'العملة',
    person: 'المدرّس أو الموظف', mode: 'طريقة الحساب', method: 'نوع الحساب', source: 'الحركة الأصلية',
    amount: kind === 'AGREEMENT' ? 'الأجر الأساسي أو سعر الوحدة' : kind === 'COUNT' ? 'الموجود فعلاً' : 'المبلغ',
    units: mode === 'LESSON' ? 'عدد الحصص المنفّذة' : mode === 'HOUR' ? 'الساعات المنفّذة' : 'التحصيل المؤكد بعملة الأجر',
    period: 'شهر الراتب', percent: 'النسبة المئوية', rate: 'ليرة لكل دولار', memo: 'البيان أو السبب', reference: 'مرجع الفاتورة',
  };
  return <AppModal opened onClose={close} size="lg">
    <AppModal.Header><AppModal.Title>{actions[kind]}</AppModal.Title><AppModal.Close /></AppModal.Header>
    <AppModal.Content><Stack gap="md">
      {hints[kind] && <Alert>{hints[kind]}</Alert>}
      <SimpleGrid cols={{base:1,sm:2}}>
        <AppDatePicker label="تاريخ الحركة" value={d.day || null}
          disabled={busy || ['OLD_DUE','OLD_ADVANCE','OPENING','SYNC','REOPEN'].includes(kind)} onChange={v => change('day', v ?? '')} />
        {[...keys(kind), 'memo','reference'].map(k => {
          if (k === 'percent' && !['MIXED','PERCENT'].includes(d.mode)) return null;
          if (k === 'amount' && (automatic || (kind === 'AGREEMENT' && ['MANUAL','PERCENT'].includes(d.mode)))) return null;
          if (k === 'units' && !['MIXED','PERCENT','LESSON','HOUR'].includes(mode ?? '')) return null;
          if (choices[k]) return <AppSelect key={k} label={labels[k]} placeholder="اختر" searchable
            data={choices[k]} value={d[k] || null} disabled={busy} onChange={(v: string | null) => change(k,v ?? '')} />;
          const numeric = ['amount','rate','units','percent'].includes(k);
          return <AppInput key={k} label={labels[k]} inputMode={numeric ? 'decimal' : 'text'}
            placeholder={k === 'rate' ? 'تلقائي حسب التاريخ' : k === 'period' ? '2026-12' : ''}
            value={d[k] ?? ''} disabled={busy} onChange={v => change(k,inputText(v))} />;
        })}
      </SimpleGrid>
      {keys(kind).includes('category') && s.labels.length > 0 && !['SETUP','WALLET','CATEGORY'].includes(kind) &&
        <AppSelect label="أو اختر تصنيفاً محفوظاً" disabled={busy} value={s.labels.includes(d.category) ? d.category : null}
          data={s.labels.map(value => ({ value, label: value }))} onChange={(v:string|null) => change('category',v ?? '')} />}
      {source && <Alert>{source.memo} · {source.reference} · {s.people.find(p => p.id === source.person)?.fullName}
        {' '}{s.wallets.find(w => w.id === source.details.wallet)?.label}</Alert>}
      <Preview />
      {error && <Alert color="red">{error}</Alert>}
      {confirming && <Text fw={600}>راجع التفاصيل أعلاه قبل الاعتماد النهائي.</Text>}
    </Stack></AppModal.Content>
    <AppModal.Footer><AppModal.FooterEnd>
      <AppButton variant="outline" onClick={close} disabled={busy}>إلغاء</AppButton>
      <AppButton onClick={submit} loading={busy}>{confirming ? 'تأكيد وحفظ' : 'مراجعة الحركة'}</AppButton>
    </AppModal.FooterEnd>
    </AppModal.Footer>
  </AppModal>;
}
