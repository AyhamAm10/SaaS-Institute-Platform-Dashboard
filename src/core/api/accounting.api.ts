import { apiClient } from './client';
import type { Currency, PaymentMethod } from './fees.api';

export type Wallet = { id: number; label: string; method: PaymentMethod; isDefault: boolean };
export type Line = { wallet: number | null; account: string; amount: number; currency: Currency; base: number };
export interface FinanceEntry {
  files: number[]; id: number; day: string; kind: string; memo: string; category: string; person: number | null;
  actor: number; reference: string | null; period: string | null; rate: number | null;
  pending: boolean; reversed: boolean; reverses: number | null; lines: Line[];
  details: { amount?: number; currency?: Currency; wallet?: number; target?: number; source?: number;
    units?: number; mode?: string; percent?: number };
}
export type Summary = { currency: Currency; revenue: number; expense: number; result: number; received: number; paid: number };
export type Statement = { person: number; currency: Currency; advance: number; due: number;
  months: { month: string; earned: number; due: number }[] };
export type BranchAmounts = { branch:string; currency:Currency; available:number; revenue:number;
  expense:number; result:number; due:number; advance:number };
export const fetchBranches = async (from:string|null,to:string|null,signal:AbortSignal) =>
  (await apiClient.get<BranchAmounts[]>('/accounting/branches',{params:{from,to},signal})).data;
export type Snapshot = {
  branches?: BranchAmounts[];
  sections: {id:number;name:string;academicYearId:number}[]; bySection: {id:number;amount:number}[];
  today: string; from: string; to: string; rate: number | null;
  book: { base: Currency; startsOn: string; closedThrough: string | null; branchId: number } | null;
  wallets: (Wallet & { balances: { currency: Currency; amount: number }[] })[];
  people: { id: number; fullName: string; teacher: { id: number } | null }[];
  position: { currency: Currency; needsRate: boolean; assets: number; liabilities: number;
    capital: number; earnings: number; exchange: number; net: number } | null;
  trial: { account: string; opening: number; debit: number; credit: number; closing: number }[];
  categories: { label: string; amount: number }[];
  receivables: { currency: Currency; amount: number }[]; labels: string[];
  totals: Summary[]; statements: Statement[]; entries: FinanceEntry[];
};
export const financeKey = ['accounting'] as const;
export type Command = Record<string, string | number>;
export const fetchLedger = async (from: string | null, to: string | null, signal: AbortSignal) =>
  (await apiClient.get<Snapshot | null>('/accounting/overview', { params: { from, to }, signal })).data || null;
export const fetchWallets = async () =>
  (await apiClient.get<{ enabled: boolean; wallets: Wallet[] }>('/accounting/options')).data.wallets;
export const saveFinance = async (command: Command) =>
  (await apiClient.post<{ id: number }>('/accounting/entries', command)).data;

export async function financeFile({id, file}: {id:number;file?:File}) {
  if (file) {
    const body = new FormData();
    body.append('file',file);
    body.append('id',String(id));
    await apiClient.post('/accounting/evidence',body,{headers:{'Content-Type':'multipart/form-data'}});
    return;
  }
  const { data } = await apiClient.get<Blob>('/accounting/evidence',{ params:{id}, responseType:'blob' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(data);
  a.download = 'receipt-' + id + '.' + (data.type.split('/')[1] || 'bin');
  a.click();
  URL.revokeObjectURL(a.href);
}
