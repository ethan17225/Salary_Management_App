import { z } from 'zod';

const optionalUserId = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().int().positive().optional()
);

const optionalParser = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? null : v),
  z.enum(['tabular', 'pdf_text', 'vision', 'ocr']).nullable()
);

const optionalShortText = (maxLen: number) =>
  z.preprocess(
    (v) => (v === undefined ? null : typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().trim().max(maxLen).nullable()
  );

export const importLogCreateSchema = z.object({
  user_id: optionalUserId,
  stage: z.enum(['parse', 'import']),
  status: z.enum(['ok', 'error']),
  filename: optionalShortText(255),
  parser_used: optionalParser,
  ocr_runtime: optionalShortText(40),
  vision_model: optionalShortText(120),
  used_llm_fallback: z.boolean().default(false),
  duration_ms: z.coerce.number().int().min(0).max(86_400_000).default(0),
  row_count: z.coerce.number().int().min(0).max(100_000).default(0),
  warning_count: z.coerce.number().int().min(0).max(100_000).default(0),
  error_message: optionalShortText(1000),
});

export const importLogUpdateSchema = z.object({
  stage: z.enum(['parse', 'import']),
  status: z.enum(['ok', 'error']),
  filename: optionalShortText(255),
  parser_used: optionalParser,
  ocr_runtime: optionalShortText(40),
  vision_model: optionalShortText(120),
  used_llm_fallback: z.boolean(),
  duration_ms: z.coerce.number().int().min(0).max(86_400_000),
  row_count: z.coerce.number().int().min(0).max(100_000),
  warning_count: z.coerce.number().int().min(0).max(100_000),
  error_message: optionalShortText(1000),
});

export const pruneImportLogsSchema = z.object({
  older_than_days: z.coerce.number().int().min(0).max(3650),
  status: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.enum(['ok', 'error']).nullable()
  ),
  user_id: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().int().positive().nullable()
  ),
});
