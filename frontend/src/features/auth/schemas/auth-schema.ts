import { z } from 'zod';
import { CURRENCIES } from '@/lib/utils';

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email address').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
  remember_me: z.boolean().optional().default(false),
});

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter your name')
    .max(80, 'Name must be 80 characters or fewer'),
  email: z
    .string()
    .trim()
    .min(1, 'Enter your email address')
    .max(254, 'Email must be 254 characters or fewer')
    .email('Enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be 128 characters or fewer'),
  remember_me: z.boolean().optional(),
});

export const updateProfileSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Enter your name')
      .max(80, 'Name must be 80 characters or fewer'),
    current_password: z.string().optional().default(''),
    new_password: z.string().optional().default(''),
  })
  .superRefine((val, ctx) => {
    if (val.new_password && val.new_password.length < 8) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_password'],
        message: 'New password must be at least 8 characters',
      });
    }
    if (val.new_password && val.new_password.length > 128) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['new_password'],
        message: 'Password must be 128 characters or fewer',
      });
    }
  });

export const forgotPasswordSchema = registerSchema.pick({ email: true });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, 'This reset link is incomplete. Request a new one.'),
    new_password: registerSchema.shape.password,
    confirm_password: z.string(),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    path: ['confirm_password'],
    message: "The passwords don't match",
  });

export const deleteAccountSchema = z
  .object({ password: z.string().optional(), confirm: z.string().optional() })
  .refine((d) => Boolean(d.password) || d.confirm?.trim() === 'DELETE', {
    message: 'Enter your password or type DELETE to confirm',
  });

export const currencySchema = z.enum(CURRENCIES, { error: 'Pick a supported currency' });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
