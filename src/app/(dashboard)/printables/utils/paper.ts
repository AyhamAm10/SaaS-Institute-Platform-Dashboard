import {registerPages} from './register';
import {individual,formFor} from '../init/forms';
import {studentForm} from './forms';
import type { ReportDocument, ReportColumn, ReportRow } from '@/src/core/api/reports.api';
import type { Options } from '../init/templates';

export interface Person {
  id:number; name:string; enrolled?:string; values?:Record<string,string|number|null>;
  subjects?:number[];
}
export interface Sheet {
  label:string; people:Person[]; columns?:string[]; subjectList?:{id:number;name:string;max?:number|string}[];
  subtitle?:string; personLabel?:string;
}
export function dates(from:string,to:string,days:string[]) {
  const start=Date.parse(from),end=Date.parse(to||from);
  if(!Number.isFinite(start+end)||end<start||end-start>365*86400000) return [];
  const labels:string[]=[];
  for(let i=start;i<=end;i+=86400000){
    const date=new Date(i);
    if(start===end||days.includes(String(date.getUTCDay()))) labels.push(date.toISOString().slice(5,10));
  }
  return labels;
}
export function chunks<T>(items:T[],n:number){
  return Array.from({length:Math.ceil(items.length/Math.max(1,n))},(_,i)=>items.slice(i*n,(i+1)*n));
}
export function buildPages(key:string,title:string,sheets:Sheet[],o:Options,stamp:string){
  const pages:ReportDocument[]=[];
  const selected=new Set(o.students.map(Number));
  for(const sheet of sheets){
    const people=sheet.people.filter(p=>!selected.size||selected.has(p.id));
    if(key==='health-record'&&o.mode==='recorded'){
      const matching=people.filter(p=>o.info.some(field=>{
        const value=String(p.values?.[field]??'').trim();
        return value&&!['false','لا','0','—'].includes(value);
      }));
      people.splice(0,people.length,...matching);
    }
    if(o.sort==='name') people.sort((a,b)=>a.name.localeCompare(b.name,'ar')||a.id-b.id);
    if(o.sort==='id') people.sort((a,b)=>a.id-b.id);
    if(o.sort==='date') people.sort((a,b)=>(a.enrolled??'').localeCompare(b.enrolled??''));
    if(key==='marks'&&o.register){
      pages.push(...registerPages(sheet.label,people,o,stamp));
      continue;
    }
    if(individual(key)){
      for(const person of people) pages.push(studentForm(key,title,sheet.label,person,o,stamp));
      continue;
    }
    const subjects=sheet.subjectList?.filter(s=>!o.subjects.length||o.subjects.includes(String(s.id)))??[];
    const matrix=['marks','final'].includes(key);
    if(matrix&&!subjects.length) continue;
    const infoSheet=!!formFor(key)||['directory','contacts','health-record'].includes(key);
    const recorded=infoSheet?o.info:sheet.columns??[];
    const fields=[
      ...(matrix?subjects.map(s=>s.name+(o.max&&s.max!=null?' / '+s.max:'')):[]),
      ...(key==='days'?dates(o.from,o.to,o.days):[]),
      ...recorded,
      ...((key==='exam'||key==='review')&&o.mode==='filled'?['العلامة','غائب','ملاحظات']:o.fields.split('|')).map(f=>f.trim()).filter(Boolean),
    ];
    const orientation=o.orientation==='auto'?(fields.length>4?'landscape':'portrait'):o.orientation==='portrait'?'portrait':'landscape';
    const wide=orientation==='landscape';
    const width=(wide?8:5)+(o.paper==='A3'?4:0);
    const maxRows=Math.floor(((wide?210:297)*(o.paper==='A3'?1.414:1)-52-(o.header?39:0)-(o.sign?23:0))/Math.min(24,Math.max(9,o.height)));
    const bands=chunks(fields.map((label,i)=>({label,i})),width);
    if(!bands.length) bands.push([]);
    for(const [part,band] of bands.entries()){
      const columns:ReportColumn[]=[{key:'n',title:'#',kind:'number',width:0.38},{key:'person',title:sheet.personLabel??'الطالب',kind:'text',width:2},
        ...band.map(({label,i}):ReportColumn=>({key:'c'+i,title:label,kind:'text'}))];
      const rows=people.map((p,index)=>{
        const row:ReportRow={n:index+1,person:p.name};
        for(const {label,i} of band){
          const disabled=matrix&&subjects[i]&&p.subjects&&!p.subjects.includes(subjects[i].id);
          const filled=(key==='exam'||key==='review')?o.mode==='filled'&&i<2:i<recorded.length;
          row['c'+i]=disabled?'—':filled?p.values?.[label]??' ':' ';
        }
        return row;
      });
      for(const block of chunks(rows,Math.max(1,Math.min(maxRows,Math.floor(o.count)||1)))){
        pages.push({key,title,orientation,generatedAt:stamp,generatedBy:null,
          subtitle:[sheet.label,sheet.subtitle,o.caption].filter(Boolean).join(' · '),
          meta:[{label:'العدد',value:String(people.length)},...(o.from?[{label:'التاريخ',value:[o.from,o.to].filter(Boolean).join(' — ')}]:[]),
            ...(bands.length>1?[{label:'مجموعة الأعمدة',value:(part+1)+' / '+bands.length}]:[])],
          blocks:[{type:'table',columns,rows:block,ruled:true},...(o.sign?[{type:'signatures' as const,items:['إعداد','مراجعة','توقيع الإدارة']}]:[])]});
      }
    }
  }
  return pages;
}
