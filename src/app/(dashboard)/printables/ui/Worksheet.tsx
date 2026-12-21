'use client';
import {LayoutFields} from './LayoutFields';
import { Group,SimpleGrid,Stack } from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import { inputText } from '@/src/core/format';
import { AppInput,AppButton,AppDatePicker,AppPageHeader,AppSelect,AppSurface } from '@/src/components/controllers';
import type { Section } from '@/src/core/api/sections.api';
import type { Exam } from '@/src/core/api/exams.api';
import { directoryFields,type Template,type Options as Config } from '../init/templates';
import {individual,formFor} from '../init/forms';
import { Preview } from './Preview';

function Header({template,back}:{template:Template;back:string}){
  return <Group justify="space-between"><AppPageHeader title={template.title} description="تتحدث المعاينة عند تغيير الخيارات." icon={<IconPrinter size={22}/>}/>
    <AppButton href={back} variant="outline">{back.startsWith('/documents')?'كل الوثائق':back.startsWith('/reports')?'كل التقارير':'كل المطبوعات'}</AppButton></Group>;
}
function MultiSelect({label,data,value,onChange,placeholder}:{
  label:string;data:(string|{label:string;value:string})[];value:string[];onChange:(ids:string[])=>void;
  placeholder?:string;searchable?:boolean;clearable?:boolean;
}){
  const options=data.map(item=>typeof item==='string'?{value:item,label:item}:item);
  const remaining=options.filter(item=>!value.includes(item.value));
  return <Stack gap={4}>
    <AppSelect key={value.join(',')} label={label} searchable placeholder={value.length?'إضافة اختيار':placeholder??'اختر'}
      value={null} data={remaining} onChange={(v:string|null)=>{if(v) onChange([...value,v]);}}/>
    {!!value.length&&<Group gap={4}>
      {value.map(id=><AppButton key={id} size="xs" variant="outline" onClick={()=>onChange(value.filter(v=>v!==id))}>
        {options.find(item=>item.value===id)?.label??id} ×
      </AppButton>)}
      {value.length>1&&<AppButton size="xs" variant="outline" onClick={()=>onChange([])}>مسح الكل</AppButton>}
    </Group>}
  </Stack>;
}
type Choice={id:number;name:string};
const items=(rows:Choice[])=>rows.map(x=>({value:String(x.id),label:x.name}));
interface Props{
  template:Template;o:Config;change:(patch:Partial<Config>)=>void;
  section:boolean;bus:boolean;exam:boolean;types:Choice[];sections:Section[];tests:Exam[];buses:Choice[];people:Choice[];subjectList:Choice[];extra:string[];
}
function Options({template,o,change,section,bus,exam,types,sections,tests,buses,people,subjectList,extra}:Props){
  const k=template.key;
  const tracks=Array.from(new Map(sections.map(s=>[s.academicBranchId,{id:s.academicBranchId,name:s.academicBranch?.name??s.grade}])).values());
  const choices=sections.filter(s=>!o.track||String(s.academicBranchId)===o.track);
  const assign=(ids:string[])=>change({sections:ids,students:[],subjects:[],exam:''});
  const one=['tests','evaluation','oral'].includes(k);
  return <AppSurface level={2} radius="lg" padding="md"><Stack>
    <SimpleGrid cols={{base:1,sm:2,lg:3}}>
      {['exam','days'].includes(template.key)&&<AppButton variant="outline" href={template.key==='exam'?'/reports/mark-entry-sheet'+(o.exam?'?examId='+o.exam:''):'/reports/attendance-sheet'+(o.sections[0]?'?sectionId='+o.sections[0]:'')}>فتح النموذج القياسي</AppButton>}
      {section&&<AppSelect label="الفرع الأكاديمي" clearable searchable data={items(tracks)} value={o.track||null}
        onChange={(v:string|null)=>change({track:v??'',sections:[],exam:'',students:[],subjects:[]})}/>}
      {section&&(exam?<AppSelect label="الشعبة" clearable searchable data={items(choices)} value={o.sections[0]??null} onChange={(v:string|null)=>assign(v?[v]:[])}/>:
        <MultiSelect label="الشعب" searchable clearable data={items(choices)} value={o.sections} onChange={assign}/>)}
      {section&&!exam&&<Group align="end"><AppButton variant="outline" onClick={()=>assign(choices.map(s=>String(s.id)))}>اختيار كل الشعب</AppButton></Group>}
      {exam&&<AppSelect label="الاختبار" searchable data={tests.map(t=>({value:String(t.id),label:[t.section.name,t.title,t.examDate.slice(0,10)].join(' · ')}))}
        value={o.exam||null} onChange={(v:string|null)=>change({exam:v??'',students:[]})}/>}
      {bus&&<AppSelect label="الحافلة" searchable data={items(buses)} value={o.bus||null} onChange={(v:string|null)=>change({bus:v??'',students:[]})}/>}
      {k==='review'&&<AppSelect label="العلامات" value={o.mode} onChange={(v:string|null)=>change({mode:v??'filled',students:[]})}
        data={[{value:'filled',label:'مراجعة المسجّل'},{value:'missing',label:'غير المرصودة فقط'}]}/>}
      {k==='ranking'&&<><AppSelect label="الترتيب" value={o.mode} onChange={(v:string|null)=>change({mode:v??'blank'})}
        data={[{value:'blank',label:'الجميع'},{value:'combined',label:'ترتيب موحّد للشعب المختارة'},{value:'top',label:'الأوائل'},{value:'bottom',label:'الأقل معدلاً'}]}/>
        <AppInput type="number" label="عدد الطلاب لكل شعبة" value={o.limit} onChange={v=>change({limit:Math.max(1,Number(inputText(v))||1)})}/></>}
      {k==='marks'&&<AppSelect label="شكل الورقة" value={o.register?'register':'subjects'}
        data={[{value:'register',label:'نموذج علامات فارغ'},{value:'subjects',label:'المواد المسندة للشعبة'}]}
        onChange={(v:string|null)=>change(v==='register'?{register:true,count:38,height:5.4,sign:false}:{register:false,count:16,height:9,sign:true})}/>}
      {o.register&&<>
        <AppInput label="عدد أعمدة الاختبارات" type="number" min={1} max={16} value={o.columnCount}
          onChange={v=>change({columnCount:Number(inputText(v))||10})}/>
        <AppInput label="الشهر والعام (اختياري)" placeholder="2026-11" value={o.month}
          onChange={v=>change({month:inputText(v).slice(0,7)})}/>
      </>}
      {!o.register&&!!types.length&&<AppSelect label="نوع الاختبار" data={items(types)} clearable value={o.examType||null} onChange={(v:string|null)=>change({examType:v??''})}/>}
      {one&&<AppSelect label="المادة" searchable clearable data={items(subjectList)} value={o.subjects[0]??null} onChange={(v:string|null)=>change({subjects:v?[v]:[],students:[]})}/>}
      {!o.register&&['marks','final'].includes(k)&&<MultiSelect label="المواد" placeholder="كل مواد الشعبة" searchable clearable data={items(subjectList)} value={o.subjects} onChange={subjects=>change({subjects})}/>}
      {!['ranking','receipt','payroll','notes','first-term','year-end'].includes(k)&&<MultiSelect label="الطلاب" placeholder="الجميع" searchable clearable data={items(people.map(p=>({...p,name:p.name+' · '+p.id})))} value={o.students} onChange={students=>change({students})}/>}
      {k==='health-record'&&<AppSelect label="السجل الصحي" value={o.mode} onChange={(v:string|null)=>change({mode:v??'blank'})}
        data={[{value:'blank',label:'جميع الطلاب'},{value:'recorded',label:'من لديهم بيانات في الحقول المختارة'}]}/>}
      {k==='notes'&&<AppSelect label="الطالب" searchable clearable data={items(people)} value={o.students[0]??null} onChange={(v:string|null)=>change({students:v?[v]:[]})}/>}
      {(formFor(k)||['directory','contacts','health-record'].includes(k))&&<MultiSelect label="حقول السجل" searchable data={k==='health-record'?extra:[...directoryFields,...extra]} value={o.info} onChange={info=>change({info})}/>}
      {!exam&&!o.register&&<><AppDatePicker label="التاريخ / من" value={o.from||null} onChange={v=>change({from:v??''})}/>
        <AppDatePicker label="حتى" value={o.to||null} onChange={v=>change({to:v??''})}/></>}
      {k==='days'&&<MultiSelect label="أيام الدوام" data={['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'].map((label,i)=>({label,value:String(i)}))} value={o.days} onChange={days=>change({days})}/>}
      {individual(k)&&<AppInput type="textarea" label="نص النموذج" placeholder="استخدم {الطالب} و{الشعبة} للتعبئة التلقائية" value={o.body} onChange={v=>change({body:inputText(v)})}/>}
      <AppInput label={individual(k)?'عنوان بديل':'وصف الورقة'} placeholder="نوع الاختبار أو الشهر أو ملاحظات" value={o.caption} onChange={e=>change({caption:inputText(e)})}/>
      {!o.register&&!(k==='review'&&o.mode==='filled')&&<AppInput label="أعمدة إضافية يفصل بينها |" value={o.fields} onChange={e=>change({fields:inputText(e)})}/>}
      {k!=='ranking'&&<AppSelect label="ترتيب الأسماء" value={o.sort} onChange={(v:string|null)=>change({sort:v??'original'})}
        data={[{value:'original',label:'ترتيب النظام'},{value:'name',label:'أبجدي'},{value:'id',label:'الرقم'},{value:'date',label:'تاريخ التسجيل'}]}/>}
    </SimpleGrid>
    <LayoutFields marks={!o.register&&['marks','final'].includes(k)}/>
  </Stack></AppSurface>;
}
function Actions({ready,save,restore,excel}:{ready:boolean;save:()=>void;restore:()=>void;excel:()=>void}){
  return <Group>
    <AppButton disabled={!ready} onClick={()=>window.print()} leftSection={<IconPrinter size={16}/>}>طباعة / PDF</AppButton>
    <AppButton variant="outline" disabled={!ready} onClick={excel}>Excel</AppButton>
    <AppButton variant="outline" onClick={save}>حفظ التنسيق</AppButton>
    <AppButton variant="outline" onClick={restore}>استعادة التنسيق</AppButton>
  </Group>;
}
export const Worksheet={Header,Options,Actions,Preview};
