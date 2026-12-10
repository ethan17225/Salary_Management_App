import { z } from 'zod';

const AMOUNT_MSG = 'Use an amount like 1842.50';

const money = (missingMsg = AMOUNT_MSG) =>
  z
    .string({ error: missingMsg })
    .transform((v) => v.replace(/[$€£,\s]/g, ''))
    .pipe(z.string().regex(/^\d+(\.\d{1,2})?$/, AMOUNT_MSG));

const toCents = (v: string | null | undefined) => (v ? Math.round(Number(v) * 100) : 0);

// Shared by the review table (per-row status) and the server action (trust boundary).
// The backend re-validates everything in integer cents.
export const importRowSchema = z
  .object({
    source_name: z
      .string({ error: 'Pick a source' })
      .trim()
      .min(1, 'Pick a source')
      .max(60, 'Source name must be 60 characters or fewer'),
    raw_source_name: z.string().trim().max(60).nullable().optional(),
    paid_on: z
      .string({ error: 'Add the pay date' })
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Add the pay date'),
    amount: money('Add the take-home amount').refine((v) => Number(v) > 0, {
      message: 'Take-home must be more than 0',
    }),
    gross: money().nullable(),
    tax: money().nullable(),
    deductions: money().nullable(),
    reimbursement: money().nullish(),
    hours: z
      .number({ error: 'Hours must be a number' })
      .positive('Hours must be more than 0')
      .lt(1000, 'Hours must be under 1000')
      .nullable(),
    note: z.string().max(200, 'Note must be 200 characters or fewer').nullable(),
    allow_duplicate: z.boolean().nullish(),
  })
  .superRefine((data, ctx) => {
    // Reimbursements aren't income; compare gross with earned take-home.
    const netCents = toCents(data.amount) - toCents(data.reimbursement);
    if (netCents <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reimbursement'],
        message: 'Reimbursements must be less than take-home pay.',
      });
      return;
    }
    if (data.gross === null) return;
    const grossCents = toCents(data.gross);
    const taxCents = toCents(data.tax);
    const dedCents = toCents(data.deductions);
    if (grossCents <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gross'],
        message: 'Gross must be more than 0',
      });
    } else if (grossCents < netCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gross'],
        message: 'Gross must be at least take-home',
      });
    } else if (taxCents + dedCents > grossCents - netCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gross'],
        message: 'Tax and deductions exceed gross minus take-home',
      });
    }
  });

export const importRowsSchema = z.object({
  rows: z.array(importRowSchema).min(1, 'Add at least one row').max(5000),
  auto_create_sources: z.boolean(),
  parse_log_id: z.number().int().positive().nullable().optional(),
});

type Nullable<T> = { [K in keyof T]: T[K] | null };

/** A candidate row from POST /api/paycheques/parse (money as decimal strings). */
export type ParsedRow = Nullable<z.input<typeof importRowSchema>> & {
  sheet_name?: string | null;
  document_type?: 'paystub' | 'cheque' | 'deposit' | 'tabular';
  confidence: number;
  warnings: string[];
  duplicate_of?: number | null;
};

export interface ParsedSheetPreview {
  name: string;
  raw_rows: Array<Array<string | null>>;
  total_rows?: number;
  header_row_index: number;
  default_source: string | null;
  default_year: number | null;
  default_note: string | null;
  inferred_mapping: Record<string, number | null>;
}

export interface ParseResponse {
  filename: string;
  detected_mime: string;
  parser_used: 'tabular' | 'pdf_text' | 'vision' | 'ocr';
  used_llm_fallback: boolean;
  rows: ParsedRow[];
  unmapped_columns: string[];
  sheets?: ParsedSheetPreview[];
  warnings?: string[];
  parse_log_id?: number | null;
}
