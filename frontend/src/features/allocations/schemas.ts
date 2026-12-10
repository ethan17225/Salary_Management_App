import { z } from 'zod';

export const allocationRuleFormSchema = z.object({
  id: z.number().int().positive().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Bucket name is required')
    .max(50, 'Bucket name must be 50 characters or fewer'),
  category: z.enum(['essentials', 'investments', 'savings', 'lifestyle']),
  percentage: z.coerce
    .number()
    .min(0.01, 'Minimum allocation is 0.01%')
    .max(100, 'Maximum allocation is 100%')
    .nullish(),
  fixed_amount: z.coerce
    .number()
    .min(0.01, 'Fixed amount must be more than 0')
    .max(10_000_000, 'Fixed amount is too large')
    .nullish(),
  source_id: z.number().int().positive().nullish(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid 6-digit hex color'),
  sort_order: z.coerce.number().int().default(0),
  active: z.boolean().default(true),
});

const hasOneAmount = (r: { percentage?: number | null; fixed_amount?: number | null }) =>
  (r.percentage == null) !== (r.fixed_amount == null);

export const allocationRuleSaveSchema = allocationRuleFormSchema.refine(hasOneAmount, {
  path: ['percentage'],
  message: 'Enter a percentage or a fixed amount',
});

export const allocationPresetSchema = z.object({
  preset: z.enum(['50-30-20', 'student-coop', 'aggressive-saver']),
});

export const batchAllocationRuleItemSchema = z
  .object({
    id: z.number().int().positive('Invalid allocation bucket ID'),
    percentage: z.coerce
      .number()
      .min(0.01, 'Minimum allocation is 0.01%')
      .max(100, 'Maximum allocation is 100%')
      .nullish(),
    fixed_amount: z.coerce
      .number()
      .min(0.01, 'Fixed amount must be more than 0')
      .max(10_000_000, 'Fixed amount is too large')
      .nullish(),
    source_id: z.number().int().positive().nullish(),
    active: z.boolean(),
    sort_order: z.coerce.number().int(),
  })
  .refine(hasOneAmount, {
    path: ['percentage'],
    message: 'Enter a percentage or a fixed amount',
  });

function validateScopeCaps(
  rules: Array<{ active: boolean; percentage?: number | null; source_id?: number | null }>,
  ctx: z.RefinementCtx
) {
  const totals = new Map<number | null, number>();
  for (const r of rules) {
    if (!r.active || r.percentage == null) continue;
    const key = r.source_id ?? null;
    totals.set(key, (totals.get(key) ?? 0) + Math.round(r.percentage * 100));
  }
  if ([...totals.values()].some((bps) => bps > 10000)) {
    ctx.addIssue({
      code: 'custom',
      message: 'Total active allocations cannot exceed 100%.',
      path: ['rules'],
    });
  }
}

export const batchAllocationRulesSchema = z
  .object({
    rules: z.array(batchAllocationRuleItemSchema).min(1, 'Select at least one bucket').max(100),
  })
  .superRefine((data, ctx) => validateScopeCaps(data.rules, ctx));

export const restoreAllocationRulesSchema = z
  .object({
    rules: z.array(allocationRuleFormSchema.omit({ id: true }).refine(hasOneAmount)).max(100),
  })
  .superRefine((data, ctx) => validateScopeCaps(data.rules, ctx));
