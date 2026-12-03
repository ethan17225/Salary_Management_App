import type { AllocationRule } from '@/lib/allocation-engine';
import type { Paycheque, Source, UserProfile } from '@/types/payday';

export interface PaychequesPageData {
  user: UserProfile | null;
  sources: Source[];
  paycheques: Paycheque[];
  allocations: AllocationRule[];
  years: number[];
}

export interface PaychequeFilterParams {
  year?: string;
  month?: string;
  source?: string;
  q?: string;
}

