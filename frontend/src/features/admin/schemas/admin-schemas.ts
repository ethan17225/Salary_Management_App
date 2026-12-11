import { z } from 'zod';

export const updateAdminConfigSchema = z.object({
  allow_registration: z.boolean(),
  enable_demo_login: z.boolean(),
  maintenance_mode: z.boolean(),
  maintenance_message: z.string().trim().max(300, 'Maintenance message must be 300 characters or fewer'),
  announcement_enabled: z.boolean(),
  announcement_text: z.string().trim().max(300, 'Announcement text must be 300 characters or fewer'),
  announcement_status: z.enum(['info', 'warning', 'error', 'success']),
  ocr_runtime: z.enum(['docker', 'local']),
  vision_model_name: z
    .string()
    .trim()
    .min(1, 'Enter a vision model name')
    .max(120, 'Vision model name must be 120 characters or fewer'),
  vision_timeout_seconds: z.coerce
    .number()
    .min(5, 'Timeout must be at least 5 seconds')
    .max(600, 'Timeout must be 600 seconds or fewer'),
  max_upload_mb: z.coerce
    .number()
    .int()
    .min(1, 'Max upload size must be at least 1 MB')
    .max(50, 'Max upload size must be 50 MB or fewer'),
  max_single_paycheque_warn_cents: z.coerce
    .number()
    .int()
    .min(100, 'Outlier threshold must be at least $1.00')
    .max(1_000_000_000, 'Outlier threshold is too large'),
});
