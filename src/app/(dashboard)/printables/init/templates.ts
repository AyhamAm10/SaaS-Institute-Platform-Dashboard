import {forms,formFor} from './forms';
export const groups = ['العلامات','الحضور','المتابعة','الطلاب','المالية','النقل','الصحة','نماذج المعهد الداخلية'];
export interface Template {
  key:string; title:string; group:number; fields:string[]; source:string;
}
function sheet(group:number,key:string,title:string,fields='',source='section-roster'): Template {
  return {group,key,title,fields:fields.split('|').filter(Boolean),source};
}
export const templates = [
  ...forms.map(f=>sheet(7,f.key,f.title,f.fields)),
  sheet(1,'attendance-log','سجل الحضور والغياب المسجّل','','attendance-log'),
  sheet(1,'absence-log','تفاصيل الغياب والتأخر','','attendance-log'),
  sheet(6,'health-record','الحالات الصحية من حقول الطالب','إجراء المتابعة'),
  sheet(0,'first-term','كشف الفصل الأول','','section-results'),
  sheet(0,'year-end','كشف نهاية العام','','section-results'),

  sheet(0,'marks','رصد علامات مواد الشعبة','ملاحظات'),
  sheet(0,'tests','علامات مادة لعدة اختبارات','اختبار ١|اختبار ٢|اختبار ٣|اختبار ٤'),
  sheet(0,'review','مراجعة علامات اختبار','العلامة|غائب|ملاحظات','mark-entry-sheet'),
  sheet(0,'exam','رصد اختبار يدوياً','العلامة|غائب|ملاحظات','mark-entry-sheet'),
  sheet(0,'final','تعبئة المحصلة يدوياً','المجموع|المعدل'),
  sheet(0,'ranking','ترتيب الطلاب والأوائل والمتابعة','','section-results'),
  sheet(0,'delivery','تسليم أوراق الاختبار','تاريخ التسليم|توقيع المستلم|ملاحظات','mark-entry-sheet'),
  sheet(1,'days','تفقد يومي أو أسبوعي أو شهري'),
  sheet(1,'periods','تفقد حسب الحصة','الأولى|الثانية|الثالثة|الرابعة|الخامسة|السادسة'),
  sheet(1,'late','التأخر والانصراف','وقت الوصول|وقت المغادرة|السبب|التوقيع'),
  sheet(2,'notes','ملاحظات طالب مسجّلة'),
  sheet(2,'behavior','ملاحظات السلوك','التاريخ|الملاحظة|الإجراء|التوقيع'),
  sheet(2,'oral','الشفهي والسلوك الأسبوعي','الشفهي|المشاركة|الواجب|السلوك|ملاحظات'),
  sheet(2,'reward','المكافآت والعقوبات','التاريخ|المكافأة أو العقوبة|السبب|المتابعة'),
  sheet(2,'evaluation','تقييم مادة','الاستيعاب|التفاعل|نقاط القوة|توصيات'),
  sheet(2,'guidance','المتابعة النفسية والتربوية والاجتماعية','نفسي|تربوي|اجتماعي|موعد المتابعة'),
  sheet(2,'term','متابعة فصلية','علمي|لغوي|سلوكي|توصيات'),
  sheet(3,'names','أسماء الطلاب'),
  sheet(3,'directory','سجل القيد وبيانات الطلاب'),
  sheet(3,'contacts','دليل التواصل'),
  sheet(3,'portal','سجل التواصل مع أولياء الأمور','تم الدخول|آخر تواصل|ملاحظات'),
  sheet(3,'transfers','الطلاب المنقولون','إلى شعبة|ملاحظات'),
  sheet(3,'unassigned','طلاب بلا شعبة','الشعبة المقترحة|ملاحظات','students-directory'),
  sheet(3,'custom','ورقة مخصصة','ملاحظات'),
  sheet(4,'section-payments','تفاصيل دفعات الدراسة حسب الشعبة','','payments-register'),
  sheet(4,'collection','تحصيل الأقساط يدوياً','المبلغ|العملة|التاريخ|رقم الإيصال|التوقيع','section-finance'),
  sheet(4,'receipt','توقيع استلام الرواتب','المبلغ|العملة|التاريخ|التوقيع','accounting'),
  sheet(4,'payroll','مستحقات المدرسين','','accounting'),
  sheet(5,'bus','خطوط النقل والعناوين','المحطة|الموعد','bus-roster'),
  sheet(5,'boarding','تفقد ركوب الحافلة','صعود|نزول|عودة|ملاحظات','bus-roster'),
  sheet(5,'transport','متابعة رسوم النقل يدوياً','العملة|المطلوب|المدفوع|المتبقي|توقيع','section-finance'),
  sheet(6,'health','سجل صحي للتعبئة اليدوية','التاريخ|الحالة|ملاحظات|الإجراء|التوقيع'),
];
export const directoryFields=['اسم الأب','اسم الأم','هاتف ولي الأمر','هاتف الأب','هاتف الأم','العنوان','الميلاد','المدرسة','الجنسية','الديانة','اللغة','الحالة','الحافلة','المدينة','الجنس'];
export const defaultLayout={paper:'A4',orientation:'auto',height:9,count:16,header:true,logo:true,sign:true,sort:'name',max:true};
export type Layout=typeof defaultLayout;
export function initial(key:string) {
  return {...defaultLayout,
    register:key==='marks',month:'',columnCount:10,
    ...(key==='marks'?{count:38,height:5.4,sign:false}:{}),
    sections:[] as string[],students:[] as string[],subjects:[] as string[],
    track:'',exam:'',bus:'',teacher:'',from:'',to:'',customLayout:false,examType:'',caption:'',body:'',mode:key==='review'?'filled':'blank',limit:5,
    days:['0','1','2','3','4'],fields:templates.find(t=>t.key===key)?.fields.join(' | ')??'',
    info:formFor(key)?.info??(key==='health-record'?[]:key==='contacts'?directoryFields.slice(2,6):directoryFields.slice(0,3)),
    sort:['exam','review','delivery','ranking','first-term','year-end'].includes(key)?'original':'name'};
}
export type Options=ReturnType<typeof initial>;
