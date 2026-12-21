'use client';
import { usePrintMirror } from './store/printables.store';
import {getApiErrorMessage} from '@/src/core/api';
import { useQuery } from '@tanstack/react-query';
import { Alert, Stack, Loader } from '@mantine/core';
import { type ReportParams,downloadDocumentExcel } from '@/src/core/api/reports.api';

import { type Template,defaultLayout } from './init/templates';
import { loadSheets,sections,exams,allBuses,allPages,sourceOptions } from './utils/loadSheets';
import {apiClient} from '@/src/core/api/client';
import type {ExamType} from '@/src/core/api/reference-data.api';
import { buildPages,dates } from './utils/paper';
import { Worksheet } from './ui/Worksheet';

export function WorksheetQuerySync({template,scope,back}:{template:Template;params:ReportParams;scope:string;back:string}){
  const k=template.key;
  const exam=['exam','review','delivery'].includes(k);
  const bus=template.group===5;
  const section=!bus&&!['unassigned','receipt','payroll'].includes(k);
  const o=usePrintMirror('options'),change=usePrintMirror('change');
  const message=usePrintMirror('message'),notify=usePrintMirror('notify');
  const choices=useQuery({queryKey:['print-sections',scope],queryFn:sections,enabled:section});
  const types=useQuery({queryKey:['print-types',scope],enabled:!o.register&&['marks','tests','final'].includes(k),
    queryFn:()=>allPages(async page=>(await apiClient.get<{data:ExamType[];totalPages:number}>('/exam-types',{params:{page,limit:100}})).data)});
  const tests=useQuery({queryKey:['print-exams',scope,o.sections[0]],queryFn:()=>exams(Number(o.sections[0])),enabled:exam});
  const buses=useQuery({queryKey:['print-buses',scope],queryFn:allBuses,enabled:bus});
  const q=sourceOptions(k,o);
  const term=['first-term','year-end'].includes(k);
  const missingPeriod=term&&(!o.from||!o.to);
  const valid=!missingPeriod&&!(o.from&&o.to&&o.from>o.to);
  const enabled=valid&&(exam?!!o.exam:bus?!!o.bus:!section||!!o.sections.length&&choices.isSuccess);
  const data=useQuery({queryKey:['worksheet',scope,q],enabled,queryFn:({signal})=>loadSheets(q,choices.data??[],signal),refetchOnWindowFocus:false,retry:false});
  const sheets=enabled?data.data??[]:[];
  const subjectList=Array.from(new Map(sheets.flatMap(s=>s.subjectList??[]).map(s=>[s.id,s])).values());
  const people=Array.from(new Map(sheets.flatMap(s=>s.people).map(p=>[p.id,p])).values());
  const extra=Array.from(new Set(people.flatMap(p=>Object.keys(p.values??{}).filter(x=>x.startsWith('إضافي · ')))));
  const issue=o.register&&o.month&&!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.month)?'أدخل الشهر والعام بصيغة 2026-11 أو اترك الحقل فارغاً':missingPeriod?'حدّد بداية الفترة الدراسية ونهايتها':k==='health-record'&&!o.info.length?'اختر الحقل الصحي المسجّل في بيانات الطلاب. إذا لم يكن متاحاً استخدم السجل اليدوي.':k==='notes'&&o.students.length!==1?'اختر طالباً واحداً. يتضمن الكشف الملاحظات الداخلية أيضاً.':!valid?'تاريخ النهاية يسبق البداية':k==='days'&&!dates(o.from,o.to,o.days).length?'حدّد يوماً أو فترة فيها أيام دوام ضمن سنة':
    k==='tests'&&!o.subjects.length?'اختر المادة':!o.register&&sheets.some(s=>s.subjectList&&!s.subjectList.length&&['marks','final'].includes(k))?'توجد شعبة بلا مواد مسندة':'';
  const examType=types.data?.find(t=>String(t.id)===o.examType)?.name;
  const pages=issue||data.isFetching||data.isError||choices.isError||tests.isError||buses.isError?[]:buildPages(k,template.title,sheets,examType&&!o.register?{...o,caption:[examType,o.caption].filter(Boolean).join(' · ')}:o,new Date(data.dataUpdatedAt).toISOString());
  const storage='layout-'+scope+'-'+k;
  function save(){
    const keys = Object.keys(defaultLayout) as (keyof typeof defaultLayout)[];
    const layout = Object.fromEntries(keys.map(key => [key, o[key]]));
    try{localStorage.setItem(storage,JSON.stringify({...layout,register:o.register,columnCount:o.columnCount,fields:o.fields,info:o.info,days:o.days}));notify('تم حفظ تنسيق الورقة على هذا الجهاز');}
    catch{notify('تعذّر حفظ التنسيق');}
  }
  function restore(){
    try{const value=localStorage.getItem(storage);if(value){const saved=JSON.parse(value);const allowed=new Set([...Object.keys(defaultLayout),'register','columnCount','fields','info','days']);change(Object.fromEntries(Object.entries(saved).filter(([key])=>allowed.has(key))));}else notify('لا يوجد تنسيق محفوظ');}
    catch{notify('تعذّرت استعادة التنسيق');}
  }
  async function excel(){
    try{await downloadDocumentExcel({...pages[0],blocks:pages.flatMap(p=>p.blocks.filter(b=>b.type!=='signatures').map(b=>({...b,title:p.subtitle})))})}
    catch(error){notify(getApiErrorMessage(error,'تعذّر تصدير الجدول'));}
  }
  return <Stack gap="lg">
    <Worksheet.Header template={template} back={back}/>
    <Worksheet.Options {...{o,change,template,people,extra,subjectList,section,exam,bus}}
      types={types.data??[]} sections={choices.data??[]} tests={tests.data??[]} buses={buses.data??[]}/>
    <Worksheet.Actions {...{save,restore,excel}} ready={!!pages.length&&!data.isFetching&&!data.isError}/>
    {message&&<Alert>{message}</Alert>}
    {choices.isError||tests.isError||buses.isError||data.isError?<Alert color="red">{getApiErrorMessage(data.error??choices.error??tests.error??buses.error,'تعذّر تحميل البيانات. تأكد من الصلاحيات والاختيارات.')}</Alert>:
      data.isFetching||choices.isLoading||tests.isLoading||buses.isLoading?<Loader size="sm"/>:
      issue?<Alert>{issue}</Alert>:pages.length?<Worksheet.Preview pages={pages} o={o}/>:
      <Alert>{enabled?'لا توجد سجلات مطابقة للتحديد':'أكمل التحديد لمعاينة الورقة'}</Alert>}
  </Stack>;
}
