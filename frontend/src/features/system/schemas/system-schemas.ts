import { z } from 'zod';

export const createSystemUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter a name')
    .max(80, 'Name must be 80 characters or fewer'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter an email address')
    .max(254, 'Email must be 254 characters or fewer')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be 128 characters or fewer'),
  role: z.enum(['USER', 'DEVELOPER', 'ADMIN']),
  is_active: z.boolean().default(true),
});

export const updateSystemUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter a name')
      .max(80, 'Name must be 80 characters or fewer'),
    email: z
      .string()
      .trim()
      .min(1, 'Enter an email address')
      .max(254, 'Email must be 254 characters or fewer')
      .email('Enter a valid email address'),
    role: z.enum(['USER', 'DEVELOPER', 'ADMIN']),
    is_active: z.boolean(),
    new_password: z.string().optional().default(''),
  })
  .superRefine((v, ctx) => {
    if (v.new_password && v.new_password.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_password'],
        message: 'New password must be at least 8 characters',
      });
    }
    if (v.new_password && v.new_password.length > 128) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_password'],
        message: 'Password must be 128 characters or fewer',
      });
    }
  });
