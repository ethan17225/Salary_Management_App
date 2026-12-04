import type { BenchmarkRunSummary } from '@/features/benchmark';
import type { ImportPipelineLogSummary } from '@/features/paycheques';
import type { SystemUserSummary } from '@/features/system';
import type { AllocationRule } from '@/lib/allocation-engine';
import type { Paycheque, Source } from '@/types/payday';

export interface AppRuntimeConfig {
  allow_registration: boolean;
  enable_demo_login: boolean;
  maintenance_mode: boolean;
  maintenance_message: string;
  announcement_enabled: boolean;
  announcement_text: string;
  announcement_status: 'info' | 'warning' | 'error' | 'success';
  ocr_runtime: 'docker' | 'local';
  vision_model_name: string;
  vision_timeout_seconds: number;
  max_upload_mb: number;
  max_single_paycheque_warn_cents: number;
}

export interface AuditLogEntry {
  id: number;
  created_at: string;
  actor_user_id: number | null;
  actor_email: string;
  actor_role: string;
  action: string;
  target_type: string;
  target_id: string | null;
  summary: string;
  details: Record<string, unknown>;
}

export interface AdminOverview {
  users: {
    total: number;
    active: number;
    suspended: number;
    by_role: Record<string, number>;
    google_linked_count: number;
    recent_signups_7d: number;
  };
  finance: {
    sources_total: number;
    sources_active: number;
    paycheques_total: number;
    total_net_cents: number;
    total_gross_cents: number;
    total_tax_cents: number;
    allocation_rules_total: number;
  };
  pipeline: {
    import_logs_total: number;
    import_logs_ok: number;
    import_logs_error: number;
    import_logs_24h: number;
    avg_duration_ms: number;
    by_parser: Record<string, number>;
    batch_runs_total: number;
    batch_runs_ok: number;
    batch_field_correct: number;
    batch_field_total: number;
  };
  system: {
    environment: string;
    database_dialect: string;
    google_oauth_enabled: boolean;
    effective_vision_enabled: boolean;
    ocr_runtime: string;
    vision_model: string;
  };
  config: AppRuntimeConfig;
  recent_audit_logs: AuditLogEntry[];
  recent_errors: ImportPipelineLogSummary[];
}

export interface AdminAppConfigResponse {
  config: AppRuntimeConfig;
  overrides: string[];
  updated_at: string | null;
  updated_by_email: string | null;
}

export interface AdminUserWorkspace {
  user: SystemUserSummary;
  sources: Source[];
  paycheques: Paycheque[];
  paycheques_total: number;
  allocations: AllocationRule[];
  settings: Record<string, string>;
  recent_import_logs: ImportPipelineLogSummary[];
  recent_batch_logs: BenchmarkRunSummary[];
}
