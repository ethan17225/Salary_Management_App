import { z } from 'zod';

const GOAL_YEAR_RE = /^\d{4}$/;

export const updateGoalSchema = z.object({
  goals: z
    .record(z.string(), z.union([z.string(), z.number(), z.null(), z.undefined()]))
    .superRefine((map, ctx) => {
      for (const [yearKey, raw] of Object.entries(map)) {
        const yearNum = Number(yearKey);
        if (!GOAL_YEAR_RE.test(yearKey) || yearNum < 1900 || yearNum > 2100) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Invalid year "${yearKey}"`,
          });
          return;
        }
        const trimmed = raw === null || raw === undefined ? '' : String(raw).trim();
        if (trimmed === '') continue;
        const n = Number(trimmed.replace(/[$€£,\s]/g, ''));
        if (!Number.isFinite(n) || n <= 0 || n >= 10_000_000) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `Goal for ${yearKey} must be between 0 and 10,000,000`,
          });
          return;
        }
      }
    })
    .transform((map) => {
      const out: Record<string, string> = {};
      for (const [yearKey, raw] of Object.entries(map)) {
        out[yearKey] = raw === null || raw === undefined ? '' : String(raw).trim();
      }
      return out;
    }),
});

export type UpdateGoalInput = z.input<typeof updateGoalSchema>;

