import type { PaymentRecord } from '@/src/core/api/fees.api';
import type { Sheet } from './paper';

export function paymentSheets(records:PaymentRecord[],ids:string[],people:{id:number;name:string}[]):Sheet[]{
  const sheets:Sheet[]=[];
  for(const id of ids){
    const section=people.find(s=>s.id===Number(id));
    for(const currency of ['SYP','USD']){
      const rows=records.filter(r=>r.status==='ACTIVE'&&r.currency===currency&&r.subscription.section.id===Number(id));
      if(!rows.length) continue;
      sheets.push({
        label:[section?.name,currency==='USD'?'دولار':'ليرة سورية'].join(' · '),
        columns:['رقم الإيصال','تاريخ الدفع','المبلغ','العملة','الطريقة','ملاحظات'],
        people:rows.map(r=>({id:r.subscription.student.id,name:r.subscription.student.fullName,values:{
          'رقم الإيصال':r.receiptNumber,'تاريخ الدفع':r.paidAt.slice(0,10),المبلغ:r.amount,العملة:currency,
          الطريقة:r.paymentMethod==='CASH'?'نقداً':r.paymentMethod==='BANK_TRANSFER'?'حوالة مصرفية':'أخرى',ملاحظات:r.note,
        }})),
      });
    }
  }
  return sheets;
}
