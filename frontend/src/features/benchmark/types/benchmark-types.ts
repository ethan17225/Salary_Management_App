import type { ImportLogParser } from '@/features/paycheques';

export type BenchmarkRunStatus = 'running' | 'ok' | 'error';

export interface BenchmarkRunSummary {
  id: number;
  user_id: number;
  user_email: string | null;
  user_name: string | null;
  created_at: string;
  finished_at: string | null;
  status: BenchmarkRunStatus;
  label: string | null;
  ocr_runtime: string | null;
  vision_model: string | null;
  prompt_sha256: string | null;
  sample_count: number;
  docs_clean: number;
  field_total: number;
  field_correct: number;
  duration_ms: number;
  error_message: string | null;
}

export interface BenchmarkMiss {
  expected: unknown;
  actual: unknown;
}

export interface BenchmarkResult {
  file: string;
  log_id: number | null;
  parser_used: ImportLogParser | null;
  duration_ms: number;
  field_total: number;
  field_correct: number;
  misses: Record<string, BenchmarkMiss>;
  warnings: string[];
  error: string | null;
  expected: Record<string, unknown>;
  actual: Record<string, unknown>;
}

export interface BenchmarkRunDetail extends BenchmarkRunSummary {
  results: BenchmarkResult[];
}
