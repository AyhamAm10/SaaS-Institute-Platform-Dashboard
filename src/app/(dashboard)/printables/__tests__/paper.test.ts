import {describe,it} from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../init/templates';
import {buildPages,dates} from '../utils/paper';

const people=[{id:2,name:'باسم',subjects:[3]},{id:1,name:'أحمد'}];
const sheet={label:'أ',people,subjectList:[{id:3,name:'عربي',max:600},{id:4,name:'علوم',max:100}]};
const stamp='2026-12-20T08:00:00Z';
describe('Printable worksheets',()=>{
  it('prints separate groups, marks exemptions and preserves the source order',()=>{
    const pages=buildPages('marks','رصد',[sheet,{...sheet,label:'ب'}],{...initial('marks'),register:false,count:1,sort:'id'},stamp);
    assert.equal(pages.length,4);
    assert.equal(pages[2].subtitle,'ب');
    const table=pages[1].blocks[0];
    assert.ok(table.type==='table');
    assert.equal(table.columns[2].title,'عربي / 600');
    assert.equal(table.rows[0].c0,' ');
    assert.equal(table.rows[0].c1,'—');
    assert.equal(people[0].id,2);
  });
  it('uses the exam entry order and never treats zero as a missing mark',()=>{
    const [page]=buildPages('exam','اختبار',[{...sheet,people:people.map(p=>({...p,values:{العلامة:0}}))}],{...initial('exam'),mode:'filled'},stamp);
    const table=page.blocks[0];
    assert.ok(table.type==='table');
    assert.equal(table.rows[0].person,'باسم');
    assert.equal(table.rows[0].c0,0);
  });
  it('splits wide sheets with stable names and only the selected students',()=>{
    const pages=buildPages('custom','كشف',[sheet],{...initial('custom'),students:['1'],fields:'1|2|3|4|5|6|7|8|9'},stamp);
    assert.equal(pages.length,2);
    for(const page of pages){
      const table=page.blocks[0];
      assert.ok(table.type==='table');
      assert.equal(table.rows.length,1);
      assert.equal(table.rows[0].person,'أحمد');
    }
  });
  it('includes working days across month boundaries and rejects reversed ranges',()=>{
    assert.deepEqual(dates('2026-12-31','2027-01-03',['4','0']),['12-31','01-03']);
    assert.deepEqual(dates('2026-12-31','2026-12-01',['4']),[]);
  });
});
describe('Institute forms',()=>{
  it('prints one internal document per selected student with no unrelated data',()=>{
    const options={...initial('certificate'),students:['2'],body:'{الطالب} في {الشعبة}',info:['الميلاد']};
    const pages=buildPages('certificate','مصدّقة',[{...sheet,people:people.map(p=>({...p,values:{الميلاد:'2010','هاتف الأب':'private'}}))}],options,stamp);
    assert.equal(pages.length,1);
    const serialized=JSON.stringify(pages);
    assert.ok(serialized.includes('باسم في أ'));
    assert.ok(serialized.includes('2010'));
    assert.ok(!serialized.includes('private'));
    assert.ok(!serialized.includes('أحمد'));
  });
  it('keeps every line of a student attendance history',()=>{
    const records=[1,2].map(n=>({id:1,name:'أحمد',values:{التاريخ:String(n)}}));
    const [page]=buildPages('attendance-log','سجل',[{label:'شعبة',columns:['التاريخ'],people:records}],initial('attendance-log'),stamp);
    const table=page.blocks[0];
    assert.ok(table.type==='table');
    assert.deepEqual(table.rows.map(row=>row.c0),['1','2']);
  });
});

it('does not disclose values in free-text columns or treat negative health flags as cases',()=>{
  const field='إضافي · حساسية';
  const students=people.map((p,i)=>({...p,values:{[field]:i?'نعم':'لا',خاص:'سري'}}));
  const pages=buildPages('health-record','متابعة',[{label:'شعبة',people:students}],
    {...initial('health-record'),mode:'recorded',info:[field],fields:'خاص'},stamp);
  const table=pages[0].blocks[0];
  assert.ok(table.type==='table');
  assert.equal(table.rows.length,1);
  assert.equal(table.rows[0].c0,'نعم');
  assert.equal(table.rows[0].c1,' ');
});

it('prints the blank monthly register with 38 students and repeats headings on the next page',()=>{
  const roster=Array.from({length:39},(_,i)=>({id:i+1,name:'طالب '+i}));
  const pages=buildPages('marks','رصد',[{label:'أ',people:roster}],{...initial('marks'),month:'2026-11',sort:'id'},stamp);
  assert.equal(pages.length,2);
  assert.equal(pages[0].orientation,'portrait');
  const first=pages[0].blocks[0],last=pages[1].blocks[0];
  assert.ok(first.type==='table'&&last.type==='table');
  assert.equal(first.columns.length,13);
  assert.equal(first.rows.length,40);
  assert.equal(last.rows[2].n,39);
  assert.equal(last.rows[0].field,'العنوان');
  assert.equal(last.rows[1].field,'التاريخ');
  assert.equal(first.rows[2].test0,undefined);
});
