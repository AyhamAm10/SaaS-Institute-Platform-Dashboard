import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { serialize } from '../utils/command';
import { rowsFor } from '../utils/rows';
import { actions, groups, restricted } from '../static-data/finance';
import type { Snapshot } from '@/src/core/api/accounting.api';

const base = { ticket:'receipt-0001',day:'2026-11-18',currency:'USD',wallet:'7',amount:'25.50' };
describe('Money operations', () => {
  it('sends only the fields of the current form, with numeric identifiers', () => {
    assert.deepEqual(serialize({ ...base,kind:'EXPENSE',category:'  إيجار ',person:'8',period:'2026-11',rate:'' }),
      {ticket:'receipt-0001',kind:'EXPENSE',day:'2026-11-18',currency:'USD',wallet:7,amount:25.5,category:'إيجار'});
  });
  it('keeps a zero count and avoids carrying over an old rate or recipient', () => {
    assert.deepEqual(serialize({ ...base,kind:'COUNT',person:'4',amount:'0',rate:'10000' }),
      {ticket:'receipt-0001',kind:'COUNT',day:'2026-11-18',currency:'USD',wallet:7,amount:0});
  });
  it('never sends cash for a settlement, or an old price for a percentage plan', () => {
    const settlement = serialize({ ...base,kind:'SETTLE',person:'4',period:'2026-11' });
    assert.equal(settlement.wallet,undefined);
    assert.equal(settlement.person,4);
    const plan = serialize({ ...base,kind:'AGREEMENT',mode:'PERCENT',percent:'10' });
    assert.equal(plan.amount,undefined);
    assert.equal(plan.percent,10);
  });
  it('provides a label for every action and separates manager operations', () => {
    for (const kind of Object.values(groups).flat()) assert.ok(actions[kind]);
    for (const kind of ['APPROVE','CLOSE','REOPEN','RUN','RATE','REVERSE']) assert.ok(restricted.includes(kind));
  });
  it('filters a teacher statement without combining currencies', () => {
    const data: Snapshot = { book:null,sections:[],bySection:[],people:[],wallets:[],entries:[],totals:[],trial:[],categories:[],
      labels:[],receivables:[],today:'2026-11-18',from:'2026-11-01',to:'2026-11-18',rate:null,position:null,
      statements:[
        {person:1,currency:'USD',advance:0,due:50,months:[]},
        {person:1,currency:'SYP',advance:0,due:250000,months:[]},
        {person:2,currency:'USD',advance:10,due:20,months:[]},
      ] };
    assert.deepEqual(rowsFor(data,'staff','1').rows.map(r => r.cells[1]),['50 $','250,000 ل.س']);
  });
});
