import { z } from 'zod';

const optionalUserId = z.preprocess(
  (v) => (v === '' || v === null || v === undefined ? undefined : Number(v)),
  z.number().int().positive().optional()
);

const optionalShortText = (maxLen: number) =>
  z.preprocess(
    (v) => (v === undefined ? null : typeof v === 'string' && v.trim() === '' ? null : v),
    z.string().trim().max(maxLen).nullable()
  );

export const batchLogCreateSchema = z
  .object({
    user_id: optionalUserId,
    status: z.enum(['running', 'ok', 'error']),
    label: optionalShortText(200),
    ocr_runtime: optionalShortText(40),
    vision_model: optionalShortText(120),
    sample_count: z.coerce.number().int().min(0).max(100_000).default(0),
    docs_clean: z.coerce.number().int().min(0).max(100_000).default(0),
    field_total: z.coerce.number().int().min(0).max(1_000_000).default(0),
    field_correct: z.coerce.number().int().min(0).max(1_000_000).default(0),
    duration_ms: z.coerce.number().int().min(0).max(86_400_000).default(0),
    error_message: optionalShortText(1000),
  })
  .superRefine((v, ctx) => {
    if (v.docs_clean > v.sample_count) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['docs_clean'],
        message: 'Clean files cannot exceed sample count.',
      });
    }
    if (v.field_correct > v.field_total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['field_correct'],
        message: 'Correct fields cannot exceed total fields.',
      });
    }
  });

export const batchLogUpdateSchema = z
  .object({
    status: z.enum(['running', 'ok', 'error']),
    label: optionalShortText(200),
    ocr_runtime: optionalShortText(40),
    vision_model: optionalShortText(120),
    sample_count: z.coerce.number().int().min(0).max(100_000),
    docs_clean: z.coerce.number().int().min(0).max(100_000),
    field_total: z.coerce.number().int().min(0).max(1_000_000),
    field_correct: z.coerce.number().int().min(0).max(1_000_000),
    duration_ms: z.coerce.number().int().min(0).max(86_400_000),
    error_message: optionalShortText(1000),
  })
  .superRefine((v, ctx) => {
    if (v.docs_clean > v.sample_count) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['docs_clean'],
        message: 'Clean files cannot exceed sample count.',
      });
    }
    if (v.field_correct > v.field_total) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['field_correct'],
        message: 'Correct fields cannot exceed total fields.',
      });
    }
  });

export const pruneBatchLogsSchema = z.object({
  older_than_days: z.coerce.number().int().min(0).max(3650),
  status: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : v),
    z.enum(['running', 'ok', 'error']).nullable()
  ),
  user_id: z.preprocess(
    (v) => (v === '' || v === null || v === undefined ? null : Number(v)),
    z.number().int().positive().nullable()
  ),
});
