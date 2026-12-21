import type {ReportColumn,ReportDocument,ReportRow} from '@/src/core/api/reports.api';
import type {Options} from '../init/templates';
import type {Person} from './paper';

export function registerPages(label:string,people:Person[],o:Options,stamp:string):ReportDocument[]{
  const landscape=o.orientation==='landscape';
  const scale=o.paper==='A3'?Math.SQRT2:1;
  const capacity=Math.floor(((landscape?210:297)*scale-64-(o.sign?13:0))/Math.max(5,o.height));
  const size=Math.max(1,Math.min(capacity,Math.floor(o.count)));
  const count=Math.max(1,Math.min(16,Math.floor(o.columnCount)||10));
  const columns:ReportColumn[]=[
    {key:'n',title:'#',kind:'number'},
    {key:'person',title:'أسماء الطلاب',kind:'text'},
    {key:'field',title:'المادة',kind:'text'},
    ...Array.from({length:count},(_,i):ReportColumn=>({key:'test'+i,title:' ',kind:'blank'})),
  ];
  const pages:ReportDocument[]=[];
  for(let offset=0;offset<people.length;offset+=size){
    const rows:ReportRow[]=people.slice(offset,offset+size).map((person,i)=>({
      n:offset+i+1,person:person.name,field:' ',
    }));
    pages.push({key:'blank-register',title:'نموذج علامات فارغ',subtitle:label,
      orientation:landscape?'landscape':'portrait',generatedAt:stamp,generatedBy:null,
      meta:[{label:'العام',value:o.month.slice(0,4)||'........'},{label:'الشهر',value:o.month.slice(5)||'........'}],
      blocks:[{type:'table',columns,ruled:true,rows:[{field:'العنوان'},{field:'التاريخ'},...rows]}]});
  }
  return pages;
}
