import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email address').email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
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
    if (val.new_password) {
      if (val.new_password.length < 8) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['new_password'],
          message: 'New password must be at least 8 characters',
        });
      }
      if (!val.current_password) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['current_password'],
          message: 'Enter your current password to set a new password',
        });
      }
    }
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
