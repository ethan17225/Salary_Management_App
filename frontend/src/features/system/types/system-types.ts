import type { UserRole } from '@/types/payday';

export interface SystemUserSummary {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  is_active: boolean;
  token_version: number;
  last_login_at: string | null;
  created_at: string;
  has_password: boolean;
  auth_providers: string[];
  sources_count: number;
  paycheques_count: number;
  import_logs_count: number;
  batch_logs_count: number;
  total_net_cents: number;
}
