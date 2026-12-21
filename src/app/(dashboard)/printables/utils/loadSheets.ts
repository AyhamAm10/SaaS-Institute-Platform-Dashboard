import {getPayments} from '@/src/core/api/fees.api';
import {paymentSheets} from './payments';
import {formFor} from '../init/forms';
import {apiClient} from '@/src/core/api/client';
import type {StudentNote} from '@/src/core/api/student-notes.api';
import type {Bus} from '@/src/core/api/reference-data.api';
import { getSections,getSectionSubjects } from '@/src/core/api/sections.api';
import { getSectionRoster } from '@/src/core/api/enrollments.api';
import { getStudents,getStudentFields,type Student } from '@/src/core/api/students.api';
import { getExams,getExamSheet } from '@/src/core/api/exams.api';
import { fetchLedger } from '@/src/core/api/accounting.api';
import { getReport } from '@/src/core/api/reports.api';
import { directoryFields,type Options } from '../init/templates';
import type { Sheet,Person } from './paper';

export async function allPages<T>(load:(page:number)=>Promise<{data:T[];totalPages:number}>){
  const first=await load(1);
  const items=[...first.data];
  for(let page=2;page<=first.totalPages;page++) items.push(...(await load(page)).data);
  return items;
}
export const allBuses=()=>allPages(async page=>(await apiClient.get<{data:Bus[];totalPages:number}>('/buses',{params:{page,limit:100}})).data);
export const sections=()=>allPages(page=>getSections({page,limit:100}));
export const exams=(sectionId:number)=>allPages(page=>getExams({sectionId:sectionId||undefined,page,limit:100}));
function person(s:Student,labels?:Map<string,string>):Person{
  const f=s.family;
  const list=[f?.fatherName,f?.motherName,f?.phone,f?.fatherPhone,f?.motherPhone,s.address,s.birthDate?.slice(0,10),
    s.school?.name,s.nationality?.name,s.religion?.name,s.language?.name,s.status?.name,s.bus?.name,s.city?.name,s.gender==='MALE'?'ذكر':s.gender==='FEMALE'?'أنثى':''];
  const values:Record<string,string>=Object.fromEntries(directoryFields.map((k,i)=>[k,list[i]??'']));
  for(const [k,v] of Object.entries(s.customFields??{})) if(labels?.has(k)) values['إضافي · '+labels.get(k)]=typeof v==='boolean'?(v?'نعم':'لا'):String(v??'');
  return {id:s.id,name:s.fullName,enrolled:s.createdAt,values};
}
export function sourceOptions(key:string,o:Options){
  return {key,register:o.register,student:key==='notes'?Number(o.students[0]):0,sections:o.sections,exam:o.exam,bus:o.bus,teacher:o.teacher,
    mode:o.mode,limit:o.limit,from:['ranking','receipt','payroll','notes','attendance-log','absence-log','section-payments','first-term','year-end'].includes(key)?o.from:'',to:['ranking','receipt','payroll','notes','attendance-log','absence-log','section-payments','first-term','year-end'].includes(key)?o.to:'',subjects:['tests','oral','evaluation'].includes(key)?o.subjects:[]};
}
export async function loadSheets(q:ReturnType<typeof sourceOptions>,choices:{id:number;name:string}[],signal:AbortSignal):Promise<Sheet[]>{
  const {key,mode}=q;
  if(key==='section-payments'){
    const rows=await allPages(page=>getPayments({page,limit:100,status:'ACTIVE',from:q.from||undefined,to:q.to||undefined}));
    return paymentSheets(rows,q.sections,choices);
  }
  if(key==='payroll'||key==='receipt'){
    const ledger=await fetchLedger(q.from||null,q.to||null,signal);
    if(!ledger?.book) throw Error('لم يتم تجهيز الحسابات');
    const people:Person[]=[];
    for(const p of ledger.people){
      if(!p.teacher||q.teacher&&p.teacher.id!==Number(q.teacher)) continue;
      if(key==='receipt'){people.push({id:p.id,name:p.fullName});continue;}
      for(const s of ledger.statements.filter(s=>s.person===p.id)){
        people.push({id:p.id,name:p.fullName,values:{العملة:s.currency,المستحق:s.due,السلفة:s.advance}});
      }
    }
    return [{label:'الأرصدة حتى '+ledger.to,personLabel:'المدرس',columns:key==='receipt'?[]:['العملة','المستحق','السلفة'],people}];
  }
  if(key==='exam'||key==='review'||key==='delivery'){
    const {exam,rows}=await getExamSheet(Number(q.exam));
    const people=rows.filter(r=>r.eligible&&(mode!=='missing'||!r.result||r.result.status==='PENDING')).map(r=>({
      id:r.student.id,name:r.student.fullName,values:mode==='filled'?{العلامة:r.result?.mark??null,غائب:r.result?.status==='ABSENT'?'نعم':' '}:undefined
    }));
    return [{label:[exam.section.name,exam.subject.name,exam.title,exam.examDate.slice(0,10),'من '+exam.maxMark].join(' · '),people}];
  }
  if(['bus','boarding','transport','unassigned'].includes(key)){
    const students=await allPages(page=>getStudents({page,limit:100,...(key==='unassigned'?{unassigned:true}:{busId:Number(q.bus)})}));
    return [{label:students[0]?.bus?.name&&key!=='unassigned'?students[0].bus.name:'',people:students.map(s=>person(s)),
      columns:key==='bus'?['العنوان','هاتف ولي الأمر']:[]}];
  }
  const output:Sheet[]=[];
  const directory=!!formFor(key)||['directory','contacts','health-record'].includes(key);
  const labels=directory?new Map((await getStudentFields()).filter(f=>f.displayInReport).map(f=>[f.name,f.label])):undefined;
  for(const sectionId of q.sections.map(Number)){
    signal.throwIfAborted();
    const label=choices.find(c=>c.id===sectionId)?.name??'';
    if(key==='attendance-log'||key==='absence-log'){
      const doc=await getReport('attendance-log',{sectionId,from:q.from||undefined,to:q.to||q.from||undefined});
      const table=doc.blocks.find(b=>b.type==='table');
      if(!table||table.type!=='table') continue;
      const people=table.rows.filter(row=>key==='attendance-log'||row.status!=='حاضر').map(row=>({
        id:Number(row.id),name:String(row.name),values:{التاريخ:String(row.date),الحالة:String(row.status),
          الدخول:String(row.arrival??''),الخروج:String(row.departure??''),ملاحظات:String(row.note??'')}
      }));
      output.push({label,people,columns:['التاريخ','الحالة','الدخول','الخروج','ملاحظات']});
      continue;
    }
    if(['ranking','first-term','year-end'].includes(key)){
      const doc=await getReport('section-results',{sectionId,from:q.from||undefined,to:q.to||undefined});
      const table=doc.blocks.find(b=>b.type==='table');
      if(!table||table.type!=='table') continue;
      const cols=table.columns.filter(c=>c.key!=='student');
      const ranked=table.rows.filter(r=>typeof r.overall==='number');
      if(mode==='combined'){
        output.push({label,people:ranked.map((r,i)=>({id:i,name:String(r.student),values:{الشعبة:label,المعدل:Number(r.overall)}}))});
        continue;
      }
      const rows=mode==='top'?ranked.slice(0,q.limit):mode==='bottom'?ranked.slice(-q.limit):table.rows;
      output.push({label,columns:cols.map(c=>c.title),people:rows.map((r,i)=>({id:i,name:String(r.student),values:Object.fromEntries(cols.map(c=>[c.title,r[c.key]==null?'':String(r[c.key])+(c.kind==='percent'?'%':'')]))}))});
      continue;
    }
    const roster=await getSectionRoster(sectionId);
    const active=roster.filter(r=>r.status===(key==='transfers'?'TRANSFERRED':'ACTIVE'));
    const subjects=!q.register&&['marks','final','tests','evaluation','oral'].includes(key)?(await getSectionSubjects(sectionId))
      .map(s=>({id:s.subjectId,name:s.subject.name,max:s.subjectMax})):[];
    const info=new Map<number,Person>();
    if(directory){
      for(const s of await allPages(page=>getStudents({sectionId,page,limit:100}))) info.set(s.id,person(s,labels));
    }
    const selected=subjects.filter(s=>q.subjects.includes(String(s.id)));
    const single=['tests','evaluation','oral'].includes(key);
    if(single&&q.subjects.length&&!selected.length) throw Error('المادة غير مسندة');
    const people=active.filter(r=>!single||!selected.length||r.takesAllSubjects||r.subjects.some(s=>s.id===selected[0].id))
      .map(r=>({id:r.student.id,name:r.student.fullName,enrolled:r.enrolledAt,
        values:info.get(r.student.id)?.values,subjects:r.takesAllSubjects?undefined:r.subjects.map(s=>s.id)}));
    output.push({label,people,subjectList:subjects,subtitle:single?selected[0]?.name:undefined});
  }
  if(key==='ranking'&&mode==='combined'){
    const people=output.flatMap(s=>s.people).sort((a,b)=>Number(b.values?.المعدل)-Number(a.values?.المعدل));
    let rank=0;
    people.forEach((p,i)=>{
      if(!i||people[i-1].values?.المعدل!==p.values?.المعدل) rank=i+1;
      p.values={...p.values,الترتيب:rank,'المعدل %':Number(p.values?.المعدل)};
    });
    return [{label:'الشعب المختارة',columns:['الشعبة','المعدل %','الترتيب'],people}];
  }
  if(key==='notes'&&q.student){
    const student=output.flatMap(s=>s.people).find(p=>p.id===q.student);
    if(!student) return [];
    const {data}=await apiClient.get<StudentNote[]>('/students/'+q.student+'/notes',{signal});
    const rows=data.filter(n=>(!q.from||n.createdAt.slice(0,10)>=q.from)&&(!q.to||n.createdAt.slice(0,10)<=q.to));
    for(const sheet of output){
      sheet.columns=['التاريخ','الملاحظة','الكاتب','النشر'];
      sheet.people=sheet.people.flatMap(p=>p.id===q.student?rows.map(n=>({...p,values:{
        التاريخ:n.createdAt.slice(0,10),الملاحظة:n.body,الكاتب:n.author,النشر:n.visibleToFamily?'للعائلة':'داخلي'
      }})):[p]);
    }
  }
  return output;
}
