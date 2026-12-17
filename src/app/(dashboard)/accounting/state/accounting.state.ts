import type { Snapshot } from '@/src/core/api/accounting.api';
export type Draft = Record<string, string>;
export interface AccountingState {
  snapshot: Snapshot | null; pending: boolean; loading: boolean; error: string; success: string;
  draft: Draft; from: string | null; to: string | null; view: string; search: string;
  manager: boolean; person: string; confirming: boolean; slip: number | null;
  evidence: (id:number,file?:File) => void; fileError:string;
  patch: (values: Partial<AccountingState>) => void;
  change: (key: string, value: string) => void;
  begin: (kind: string, source?: number) => void;

}
