import { z } from 'zod';

export const saveSourceSchema = z.object({
  id: z.number().int().positive().nullable().optional(),
  name: z
    .string()
    .trim()
    .min(1, 'Name is required')
    .max(60, 'Name must be 60 characters or fewer'),
  kind: z.enum(['job', 'government', 'other']).default('job'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Colour must look like #E85D3F')
    .default('#E85D3F'),
  archived: z.boolean().optional().default(false),
  is_tax_withheld: z.boolean().default(true),
  tax_reserve_percent: z.coerce
    .number()
    .min(0, 'Reserve % cannot be negative')
    .max(60, 'Reserve % cannot exceed 60%')
    .default(0),
  pay_schedule: z
    .enum(['auto', 'weekly', 'biweekly', 'semimonthly', 'monthly', 'irregular'])
    .default('auto'),
});

export const deleteSourceSchema = z.object({
  id: z.coerce.number().int().positive('Invalid source ID'),
});

export const mergeSourceSchema = z
  .object({
    id: z.number().int().positive('Invalid source ID'),
    target_source_id: z.number().int().positive('Pick a source to merge into'),
    keep_name_as_alias: z.boolean().default(true),
  })
  .refine((d) => d.id !== d.target_source_id, {
    path: ['target_source_id'],
    message: 'Pick a different source to merge into',
  });

export const deleteAliasSchema = z.object({
  id: z.number().int().positive('Invalid import name'),
});

export type SaveSourceInput = z.input<typeof saveSourceSchema>;

