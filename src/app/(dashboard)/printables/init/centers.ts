import { formFor } from './forms';

export const centers = {
  reports: ['التقارير','استعرض البيانات المسجّلة والنتائج المحسوبة، ثم اطبعها أو صدّرها.'],
  printables: ['المطبوعات','اختر ورقة عمل بخانات فارغة لتعبئتها باليد.'],
  documents: ['الوثائق','أصدر وثيقة لطالب أو جهة، وراجع بياناتها قبل الطباعة.'],
};
export type Center=keyof typeof centers;

const reportSheets=['names','directory','contacts','transfers','unassigned','section-payments','payroll',
  'bus','health-record','notes','ranking','first-term','year-end','attendance-log','absence-log','review'];
export function destination(key:string):Center{
  if(formFor(key)) return 'documents';
  return reportSheets.includes(key)?'reports':'printables';
}

const categories=[
  ['الطلاب','names directory contacts transfers unassigned student-card section-student-info students-directory exam-candidates section-roster'],
  ['الأكاديمية','first-term year-end ranking review student-transcript exam-results section-results subject-performance timetable'],
  ['الدوام','attendance-log absence-log daily-attendance student-attendance section-attendance frequent-absences'],
  ['المالية','section-payments student-statement daily-cashbox payments-register overdue-aging upcoming-dues monthly-collection section-finance discounts cancelled-payments students-without-contract'],
  ['الكادر التدريسي','teacher-load payroll staff-activity'],
  ['النقل','bus bus-roster'],
  ['الإحصائيات','enrollment-stats'],
  ['المتابعة','health-record notes student-monthly family-access'],
];
export const reportGroups=categories.map(([label])=>label);
export function reportGroup(key:string){
  const index=categories.findIndex(([,keys])=>keys.split(' ').includes(key));
  return index<0?0:index;
}
export function catalogCenter(key:string):Center{
  if(['student-attendance-certificate','student-weekly-schedule'].includes(key))return 'documents';
  return ['attendance-sheet','mark-entry-sheet'].includes(key)?'printables':'reports';
}
