'use client';
import { usePrintMirror } from './store/printables.store';
import { useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Alert, Center, Group, Loader, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconPrinter,IconReportAnalytics,IconFileCertificate } from '@tabler/icons-react';
import { inputText } from '@/src/core/format';
import { AppInput,AppButton, AppPageHeader } from '@/src/components/controllers';
import { useAuth,PERMISSIONS } from '@/src/core/auth';
import { useOperationalContextStore } from '@/src/core/context';
import { useReportCatalogQuery,type ReportDefinition,type ReportParams } from '@/src/core/api/reports.api';
import { getStudentById } from '@/src/core/api/students.api';
import { reportLink } from '@/src/components/controllers/report/init/report-link';
import { ReportCard } from '../reports/ui/ReportCard';
import { usePathname,redirect } from 'next/navigation';
import { catalogCenter,centers,destination,reportGroup,reportGroups,type Center as CenterKey } from './init/centers';
import { groups,templates } from './init/templates';
import { WorksheetController } from './WorksheetController';

export function PrintablesQuerySync(){
  const path=usePathname();
  const center: CenterKey = path==='/reports'?'reports':path==='/documents'?'documents':'printables';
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
  const query=new URLSearchParams(search.toString());
  if(active&&destination(active.key)!==center) redirect('/'+destination(active.key)+'?'+query.toString());
  query.delete('sheet');
  const base='/'+center+(query.size?'?'+query.toString():'');
  if(active) return <WorksheetController key={scope+search.toString()} scope={scope} template={active} back={base}
    params={{...params,sectionId:params.sectionId??enrollment?.sectionId}} />;
  const Icon={reports:IconReportAnalytics,documents:IconFileCertificate,printables:IconPrinter}[center];
  const labels=center==='reports'?reportGroups:center==='documents'?['وثائق الطالب','نماذج المعهد الداخلية']:groups;
  const items:{report:ReportDefinition;group:number;href:string}[]=available.filter(t=>destination(t.key)===center).map(t=>({
    group:center==='reports'?reportGroup(t.key):center==='documents'?1:t.group,
    report:{key:t.key,title:t.title,description:t.fields.join(' · ')||centers[center][1],category:'sheets',permission:'',params:[]},
    href:base+(query.size?'&':'?')+'sheet='+t.key,
  }));
  for(const report of reports){
    if(catalogCenter(report.key)!==center||['mark-entry-sheet','attendance-sheet','attendance-log'].includes(report.key)) continue;
    const known=Object.fromEntries(Object.entries(params).filter(([k])=>report.params.some(p=>p.kind+'Id'===k)));
    const href=reportLink(report.key,known);
    items.push({report,group:center==='documents'?0:reportGroup(report.key),href:center==='documents'?href.replace('/reports/','/documents/'):href});
  }
  const visible=items.filter(({report,group})=>[report.title,report.description,labels[group]].join(' ').includes(filter.trim()));
  const grid=(list:typeof items)=><SimpleGrid cols={{base:1,sm:2,lg:3}}>{list.map(({report,href})=>
    <Stack key={report.key} gap={4}>
      <ReportCard report={report} href={href}/>
      <AppButton variant="outline" onClick={()=>toggle(report.key)}>{stars.includes(report.key)?'★ إزالة من المفضلة':'☆ حفظ بالمفضلة'}</AppButton>
    </Stack>)}</SimpleGrid>;
  const starred=visible.filter(i=>stars.includes(i.report.key));
  return <Stack gap="lg">
    <AppPageHeader title={centers[center][0]} icon={<Icon size={22}/>} description={centers[center][1]}/>
    <Group><AppInput placeholder={'بحث في '+centers[center][0]} value={filter} onChange={e=>setFilter(inputText(e))}/>
      {query.size>0&&<AppButton href={'/'+center} variant="outline">إلغاء التحديد {student.data?.fullName}</AppButton>}
    </Group>
    {!!starred.length&&<><Text fw={600}>المفضلة</Text>{grid(starred)}</>}
    {labels.map((label,i)=>{
      const list=visible.filter(item=>item.group===i&&!stars.includes(item.report.key));
      return list.length?<Stack key={label}><Text fw={600} size="lg">{label}</Text>{grid(list)}</Stack>:null;
    })}
    {!visible.length&&<Text>لا توجد نتائج مطابقة</Text>}
  </Stack>;
}
