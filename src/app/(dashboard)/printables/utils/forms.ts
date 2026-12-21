import type {ReportDocument,ReportBlock} from '@/src/core/api/reports.api';
import type {Options} from '../init/templates';
import type {Person} from './paper';

export function studentForm(key:string,title:string,label:string,p:Person,o:Options,stamp:string):ReportDocument{
  const blocks:ReportBlock[]=[{type:'fields',columns:2,items:[
    {label:'اسم الطالب',value:p.name},{label:'رقم الطالب',value:String(p.id)},
    ...o.info.map(field=>({label:field,value:p.values?.[field]??'—'}))
  ]}];
  const text=o.body.trim()||(['certificate','draft'].includes(key)?
    'تشهد إدارة المعهد بأن الطالب/ة {الطالب} مسجّل/ة في شعبة {الشعبة} ضمن السنة الدراسية المبيّنة أعلاه.':'');
  if(text) blocks.push({type:'note',tone:'neutral',text:text.replaceAll('{الطالب}',()=>p.name).replaceAll('{الشعبة}',()=>label)});
  const fields=o.fields.split('|').map(f=>f.trim()).filter(Boolean);
  if(fields.length) blocks.push({type:'fields',columns:2,items:fields.map(field=>({label:field,value:'................................'}))});
  if(o.sign) blocks.push({type:'signatures',items:['أمين السر','مدير المعهد','الختم']});
  return {key,title:o.caption.trim()||title,subtitle:'نموذج داخلي · '+label,orientation:o.orientation==='landscape'?'landscape':'portrait',
    meta:o.from?[{label:'التاريخ',value:o.from}]:[],blocks,generatedAt:stamp,generatedBy:null};
}
