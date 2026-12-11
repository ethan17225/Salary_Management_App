import { z } from 'zod';

const optionalMoneySchema = z
  .union([z.string(), z.number(), z.null(), z.undefined()])
  .transform((val) => {
    if (val === null || val === undefined || String(val).trim() === '') return null;
    const num = Number(String(val).replace(/[$€£,\s]/g, ''));
    return Number.isFinite(num) ? Math.round(num * 100) / 100 : Number.NaN;
  })
  .refine((val) => val === null || (!Number.isNaN(val) && val >= 0), {
    message: 'Must be a valid non-negative amount',
  });

export const savePaychequeSchema = z
  .object({
    id: z.number().int().positive().nullable().optional(),
    source_id: z.coerce.number().int().positive('Pick a source'),
    amount: z
      .union([z.string(), z.number()])
      .transform((v) => String(v).replace(/[$€£,\s]/g, '').trim())
      .refine(
        (v) => {
          const n = Number(v);
          return v !== '' && Number.isFinite(n) && n > 0 && n < 10_000_000;
        },
        { message: 'Amount must be between 0 and 10,000,000' }
      ),
    gross: optionalMoneySchema.optional().default(null),
    tax: optionalMoneySchema.optional().default(null),
    deductions: optionalMoneySchema.optional().default(null),
    reimbursement: optionalMoneySchema.optional().default(null),
    paid_on: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must look like 2026-11-08')
      .refine((s) => {
        const [y, m, d] = s.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
      }, 'Date must be a valid calendar date'),
    hours: z
      .union([z.string(), z.number(), z.null(), z.undefined()])
      .transform((v) => (v === null || v === undefined ? '' : String(v).trim()))
      .refine(
        (v) => {
          if (v === '') return true;
          const n = Number(v);
          return Number.isFinite(n) && n > 0 && n < 1000;
        },
        { message: 'Hours must be between 0 and 1000' }
      ),
    note: z
      .string()
      .max(200, 'Note must be 200 characters or fewer')
      .optional()
      .default(''),
  })
  .superRefine((data, ctx) => {
    const toCents = (n: number) => Math.round(n * 100);
    // Reimbursements aren't income; compare gross against earned take-home in integer cents.
    const earnedNetCents = toCents(Number(data.amount)) - toCents(data.reimbursement ?? 0);
    if (earnedNetCents <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['reimbursement'],
        message: 'Reimbursements must be less than take-home pay.',
      });
      return;
    }
    if (data.gross !== null && toCents(data.gross) < earnedNetCents) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gross'],
        message: 'Gross pay must be at least equal to net take-home pay.',
      });
    }
    if (
      data.gross !== null &&
      toCents(data.tax ?? 0) + toCents(data.deductions ?? 0) >
        toCents(data.gross) - earnedNetCents
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gross'],
        message: 'Taxes + deductions cannot exceed (Gross - Net).',
      });
    }
  });

export const deletePaychequeSchema = z.object({
  id: z.coerce.number().int().positive('Invalid paycheque ID'),
});

export const bulkPaychequesSchema = z
  .object({
    action: z.enum(['delete', 'reassign']),
    ids: z
      .array(z.number().int().positive())
      .min(1, 'Select at least one paycheque')
      .max(500, 'Select 500 paycheques or fewer'),
    source_id: z.number().int().positive().nullable().optional(),
  })
  .refine((d) => d.action !== 'reassign' || d.source_id != null, {
    path: ['source_id'],
    message: 'Pick a source to move them to',
  });

export type SavePaychequeInput = z.input<typeof savePaychequeSchema>;

