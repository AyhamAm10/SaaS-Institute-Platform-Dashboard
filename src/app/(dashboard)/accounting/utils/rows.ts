import type { Snapshot } from '@/src/core/api/accounting.api';
import { accounts, actions, money, modes } from '../static-data/finance';

export const views = { branches: 'كل الفروع', history: 'الحركات', staff: 'مستحقات الفريق', salary: 'رواتب الأشهر',
  summary: 'الدخل والمصروف', cash: 'حركة الحسابات', categories: 'صافي كل تصنيف',
  sections:'حسب الشعبة', position: 'الوضع المالي', trial: 'ميزان المراجعة', journal: 'تفاصيل القيود', agreements: 'اتفاقات الأجور' };
export type Row = { id: string; cells: string[]; entry?: number };
export function rowsFor(s: Snapshot, view: string, person: string) {
  const rows: Row[] = [];
  const name = (id: number | null) => s.people.find(p => p.id === id)?.fullName ?? (id ? '#' + id : '—');
  const add = (cells: string[], entry?: number) => rows.push({ id: String(rows.length), cells, entry });
  const base = (n: number) => money(n, s.book?.base);
  let columns: string[];
  if (view === 'staff' || view === 'salary') {
    columns = view === 'staff' ? ['الاسم','المستحق المتبقي','سلفة قائمة'] : ['الاسم','الشهر','صافي الأجر','المتبقي'];
    for (const p of s.statements.filter(p => !person || p.person === Number(person))) {
      if (view === 'staff') add([name(p.person),money(p.due,p.currency),money(p.advance,p.currency)]);
      else for (const m of p.months) add([name(p.person),m.month,money(m.earned,p.currency),money(m.due,p.currency)]);
    }
  } else if (view === 'summary') {
    columns = ['العملة','المقبوض','المدفوع','الدخل','التكاليف','النتيجة','على الطلاب حالياً'];
    s.totals.forEach(t => add([t.currency,...[t.received,t.paid,t.revenue,t.expense,t.result,
      s.receivables.find(r => r.currency === t.currency)?.amount ?? 0].map(n => money(n,t.currency))]));
  } else if (view === 'categories') {
    columns = ['التصنيف','الصافي بعملة التقارير'];
    s.categories.forEach(c => add([accounts[c.label] ?? c.label,base(c.amount)]));
  } else if (view === 'branches') {
    columns = ['الفرع','العملة','المتاح','الدخل','التكاليف','النتيجة','المستحق للفريق','السلف'];
    for (const b of s.branches ?? []) add([b.branch,b.currency,...[b.available,b.revenue,b.expense,b.result,b.due,
      b.advance].map(n => money(n,b.currency))]);
  } else if (view === 'sections') {
    columns = ['الشعبة','صافي الدخل بعد التكاليف المرتبطة'];
    for (const item of s.bySection) add([item.id ? (s.sections.find(c => c.id === item.id)?.name ?? '') +
      ' · #' + item.id : 'عام للفرع', base(item.amount)]);
  } else if (view === 'position') {
    columns = ['البند','حتى نهاية الفترة'];
    const p = s.position;
    if (p) {
      add(['الموجودات',base(p.assets)]);
      add(['الالتزامات',base(p.liabilities)]);
      add(['الرصيد الافتتاحي وتمويل المالك بعد المسحوبات',base(p.capital)]);
      add(['نتيجة النشاط التراكمية',base(p.earnings)]);
      add(['أثر تحويل العملات وإعادة التقييم',p.needsRate ? 'أدخل سعر الدولار' : base(p.exchange)]);
      add(['صافي الموجودات',base(p.net)]);
    }
  } else if (view === 'trial') {
    columns = ['الحساب','قبل الفترة','مدين','دائن','نهاية الفترة'];
    s.trial.forEach(t => add([accounts[t.account],...[t.opening,t.debit,t.credit,t.closing].map(base)]));
  } else if (view === 'agreements') {
    columns = ['الاسم','يسري من','الاتفاق','الأجر','النسبة'];
    for (const e of s.entries.filter(e => e.kind === 'AGREEMENT' && (!person || e.person === Number(person))))
      add([name(e.person),e.day,modes[e.details.mode ?? ''],money(e.details.amount ?? 0,e.details.currency),
        String(e.details.percent ?? 0) + '%'],e.id);
  } else {
    columns = view === 'history' ? ['رقم','التاريخ','الحركة','الاسم أو التصنيف','المبلغ','البيان'] :
      ['رقم','التاريخ','الحركة','الحساب','المبلغ','بعملة التقارير'];
    for (const e of s.entries) {
      if (e.day < s.from && !e.pending) continue;
      if (person && e.person !== Number(person)) continue;
      const title = actions[e.kind] + (e.reversed ? ' · معكوسة' : '') + (e.pending ? ' · معلقة' : '');
      const head = [String(e.id),e.day,title];
      if (view === 'history') add([...head,e.person ? name(e.person) : e.category,
        e.details.amount == null ? '—' : money(e.details.amount,e.details.currency),e.memo],e.id);
      else for (const l of e.lines) {
        if (view === 'cash' && !l.wallet) continue;
        const account = s.wallets.find(w => w.id === l.wallet)?.label ?? accounts[l.account];
        add([...head,account,money(l.amount,l.currency),base(l.base)],e.id);
      }
    }
  }
  return { columns, rows };
}

export function exportRows(columns: string[], rows: Row[]) {
  const csv = [columns,...rows.map(r => r.cells)].map(row => row.map(cell => {
    const safe = /^[\s]*[=+@-]/.test(cell) ? "'" + cell : cell;
    return '"' + safe.replaceAll('"','""') + '"';
  }).join(',')).join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob(['\ufeff',csv], { type:'text/csv;charset=utf-8' }));
  link.download = 'finance.csv';
  link.click();
  URL.revokeObjectURL(link.href);
}
