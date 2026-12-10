import type { AllocationCategory, AllocationRule } from '@/lib/allocation-engine';

export type SourceKind = 'job' | 'government' | 'other';
export type SplitKind = 'tax_reserve' | 'bucket';

export interface PaychequeSplit {
  id: number;
  paycheque_id: number;
  kind: SplitKind;
  rule_id: number | null;
  label: string;
  category: AllocationCategory | null;
  color: string;
  weight_bps: number | null;
  amount_cents: number;
  sort_order: number;
  completed_at: string | null;
}
export type PaySchedule =
  | 'auto'
  | 'weekly'
  | 'biweekly'
  | 'semimonthly'
  | 'monthly'
  | 'irregular';

export interface Source {
  id: number;
  name: string;
  kind: SourceKind;
  color: string;
  archived: number | boolean;
  is_tax_withheld?: number | boolean;
  tax_reserve_bps?: number;
  pay_schedule?: PaySchedule;
}

export interface Paycheque {
  id: number;
  source_id: number;
  paid_on: string;
  amount_cents: number;
  gross_cents?: number | null;
  tax_cents?: number | null;
  deductions_cents?: number | null;
  reimbursement_cents?: number | null;
  hours?: number | null;
  note?: string;
  import_log_id?: number | null;
  splits?: PaychequeSplit[];
}

export interface PaydaySettings {
  goal_cents?: string;
  [key: string]: string | undefined;
}

export type UserRole = 'USER' | 'DEVELOPER' | 'ADMIN';

export interface ImpersonatorInfo {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

export interface UserProfile {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  is_active: boolean;
  last_login_at?: string | null;
  created_at: string;
  has_password?: boolean;
  is_demo?: boolean;
  auth_providers?: ('google')[];
  impersonated_by?: ImpersonatorInfo | null;
}

export interface AuthProviders {
  google: boolean;
  password_reset?: boolean;
  demo_login: boolean;
  allow_registration: boolean;
  maintenance_mode: boolean;
  maintenance_message: string;
}

export interface PublicAppStatus {
  maintenance_mode: boolean;
  maintenance_message: string;
  announcement_enabled: boolean;
  announcement_text: string;
  announcement_status: 'info' | 'warning' | 'error' | 'success';
  allow_registration: boolean;
  demo_login: boolean;
}

export interface PaydayState {
  user?: UserProfile | null;
  sources: Source[];
  paycheques: Paycheque[];
  settings: PaydaySettings;
  allocations: AllocationRule[];
}

export interface UpcomingPayday {
  source: Source;
  gap: number;
  next: string;
  amount: number;
}

export type ActionState<T = undefined> =
  | { success: true; data?: T }
  | {
      success: false;
      error: string;
      fieldErrors?: Record<string, string[]>;
      sessionExpired?: boolean;
    };

