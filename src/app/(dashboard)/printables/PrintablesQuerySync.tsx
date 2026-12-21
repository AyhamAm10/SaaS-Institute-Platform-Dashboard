'use client';
import { usePrintMirror } from './store/printables.store';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Alert, Center, Group, Loader, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import { inputText } from '@/src/core/format';
import { AppInput,AppButton, AppPageHeader } from '@/src/components/controllers';
import { useAuth,PERMISSIONS } from '@/src/core/auth';
import { useOperationalContextStore } from '@/src/core/context';
import { useReportCatalogQuery,type ReportDefinition,type ReportParams } from '@/src/core/api/reports.api';
import { getStudentById } from '@/src/core/api/students.api';
import { reportLink } from '@/src/components/controllers/report/init/report-link';
import { ReportCard } from '../reports/ui/ReportCard';
import { groups,templates } from './init/templates';
import { WorksheetController } from './WorksheetController';

export function PrintablesQuerySync(){
  const search=useSearchParams();
  const {can,user}=useAuth();
  const branch=useOperationalContextStore(s=>s.activeBranchId);
  const year=useOperationalContextStore(s=>s.activeAcademicYearId);
  const scope=[user?.id,branch,year].join('-');
  const catalog=useReportCatalogQuery();
  const filter=usePrintMirror('filter'),setFilter=usePrintMirror('setFilter');
  const favorites=usePrintMirror('favorites'),setFavorites=usePrintMirror('setFavorites');
  const params:ReportParams={};
  for(const name of ['studentId','sectionId','examId','teacherId','busId'] as const){
    const value=Number(search.get(name));
    if(Number.isSafeInteger(value)&&value>0) params[name]=value;
  }
  const student=useQuery({queryKey:['print-student',scope,params.studentId],queryFn:()=>getStudentById(Number(params.studentId)),enabled:!!params.studentId&&can(PERMISSIONS.studentsView)});
  const enrollment=student.data?.studentEnrollments?.find(e=>e.academicYearId===year&&e.status==='ACTIVE');
  const reports=catalog.data??[];
  const available=templates.filter(t=>!['collection','transport'].includes(t.key)||can(PERMISSIONS.studentsView)).filter(t=>t.source==='accounting'?can(PERMISSIONS.accountingView):reports.some(r=>r.key===t.source));
  const active=available.find(t=>t.key===search.get('sheet'));
  const storage='print-favorites-'+user?.id;
  const saved=useQuery({queryKey:[storage],queryFn:():string[]=>JSON.parse(localStorage.getItem(storage)??'[]'),retry:false});
  const stars=favorites??saved.data??[];
  const toggle=(id:string)=>{
    const next=stars.includes(id)?stars.filter(x=>x!==id):[...stars,id];
    setFavorites(next);
    try{localStorage.setItem(storage,JSON.stringify(next));}catch{/* Session only */}
  };
  if(catalog.isLoading||student.isLoading) return <Center py="xl"><Loader /></Center>;
  if(catalog.isError||student.isError) return <Alert color="red">تعذّر تحميل المطبوعات أو بيانات الطالب</Alert>;
  const base=reportLink('printables',params).replace('/reports/','/');
  if(active) return <WorksheetController key={scope+search.toString()} scope={scope} template={active} back={base}
    params={{...params,sectionId:params.sectionId??enrollment?.sectionId}} />;
  const matches=(r:ReportDefinition)=>[r.title,r.description].join(' ').includes(filter.trim());
  const cards=available.map(t=>({key:t.key,title:t.title,description:t.fields.join(' · ')||'تخصيص الأعمدة ومعاينة الورقة قبل الطباعة',category:'sheets' as const,permission:'',params:[],group:t.group})).filter(matches);
  const grid=(items:typeof cards)=> <SimpleGrid cols={{base:1,sm:2,lg:3}}>{items.map(t=>
    <Stack key={t.key} gap={4}>
      <ReportCard report={t} href={base+(base.includes('?')?'&':'?')+'sheet='+t.key}/>
      <AppButton variant="outline" onClick={()=>toggle(t.key)}>{stars.includes(t.key)?'★ إزالة من المفضلة':'☆ حفظ بالمفضلة'}</AppButton>
    </Stack>)}</SimpleGrid>;
  const filled=reports.filter(matches).filter(r=>!['student-attendance-certificate','student-weekly-schedule','attendance-log'].includes(r.key));
  return <Stack gap="lg">
    <AppPageHeader title="المطبوعات" icon={<IconPrinter size={22}/>} description="اختر ورقة للتعبئة اليدوية أو كشفاً من البيانات المسجّلة."/>
    <Group><AppInput placeholder="ابحث عن مطبوعة…" value={filter} onChange={e=>setFilter(inputText(e))}/>
      <AppButton href="/documents" variant="outline">الوثائق</AppButton>
      {Object.keys(params).length>0&&<AppButton href="/printables" variant="outline">إلغاء التحديد {student.data?.fullName}</AppButton>}
    </Group>
    {cards.some(t=>stars.includes(t.key))&&<><Text fw={600}>المفضلة</Text>{grid(cards.filter(t=>stars.includes(t.key)))}</>}
    {groups.map((label,i)=>cards.some(t=>t.group===i)&&<Stack key={label}><Text fw={600} size="lg">{label}</Text>{grid(cards.filter(t=>t.group===i))}</Stack>)}
    {filled.length>0&&<><Text fw={600} size="lg">كشوف من البيانات المسجّلة</Text>
      <SimpleGrid cols={{base:1,sm:2,lg:3}}>{filled.map(report=><ReportCard key={report.key} report={report}
        href={reportLink(report.key,Object.fromEntries(Object.entries(params).filter(([k])=>report.params.some(p=>p.kind+'Id'===k))))}/>)}</SimpleGrid></>}
    {!cards.length&&!filled.length&&<Text>لا توجد مطبوعات مطابقة</Text>}
  </Stack>;
}
