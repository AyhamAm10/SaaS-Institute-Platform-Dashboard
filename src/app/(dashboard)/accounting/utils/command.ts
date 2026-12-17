import type { Command } from '@/src/core/api/accounting.api';
import type { Draft } from '../state/accounting.state';
import { fields } from '../static-data/finance';

export function keys(kind: string) {
  const section = ['INCOME','EXPENSE','SALARY','BONUS','DEDUCT','REQUEST','RECURRING','BILL','DEPRECIATE'].includes(kind);
  return [...(section ? ['section'] : []), ...(fields[kind] ?? 'category wallet currency amount rate').split(' ').filter(Boolean)];
}
export function serialize(d: Draft): Command {
  const result: Command = { kind: d.kind, ticket: d.ticket };
  for (const k of [...keys(d.kind), 'memo', 'reference', 'day']) {
    const value = d[k]?.trim();
    if (!value || (k === 'section' && value === 'all')) continue;
    if (k === 'percent' && !['PERCENT','MIXED'].includes(d.mode)) continue;
    if (k === 'amount' && d.kind === 'AGREEMENT' && ['PERCENT','MANUAL'].includes(d.mode)) continue;
    const numeric = ['section','wallet','target','amount','rate','person','source','units','percent'].includes(k);
    result[k] = numeric ? Number(value) : value;
  }
  return result;
}
