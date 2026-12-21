import assert from 'node:assert/strict';
import {it} from 'node:test';
import {catalogCenter,destination,reportGroup,reportGroups} from '../init/centers';
import {initial,templates} from '../init/templates';
import {formattedPages} from '../utils/print-layout';

it('separates input sheets from calculated results and individually issued forms',()=>{
  assert.equal(destination('exam'),'printables');
  assert.equal(destination('review'),'reports');
  assert.equal(destination('receipt'),'printables');
  assert.equal(destination('payroll'),'reports');
  assert.equal(destination('year-end'),'reports');
  assert.equal(destination('certificate'),'documents');
  assert.equal(catalogCenter('student-weekly-schedule'),'documents');
  assert.equal(catalogCenter('attendance-sheet'),'printables');
  assert.equal(reportGroups[reportGroup('absence-log')],'الدوام');
  assert.equal(new Set(templates.map(t=>t.key)).size,templates.length);
});

it('preserves zero marks, repeats columns and prints totals once',()=>{
  const pages=formattedPages({key:'grades',title:'نتائج',orientation:'portrait',meta:[],generatedAt:'2026-12-01',generatedBy:null,
    blocks:[{type:'table',columns:[{key:'mark',title:'العلامة',kind:'number'}],rows:[{mark:0},{mark:5}],totals:[{mark:5}]}]},
    {...initial('grades'),count:1,orientation:'landscape'});
  assert.equal(pages.length,2);
  const a=pages[0].blocks[0],b=pages[1].blocks[0];
  assert.ok(a.type==='table'&&b.type==='table');
  assert.equal(a.rows[0].mark,0);
  assert.equal(a.totals,undefined);
  assert.deepEqual(a.columns,b.columns);
  assert.equal(b.totals?.[0].mark,5);
  assert.equal(pages[1].orientation,'landscape');
});
