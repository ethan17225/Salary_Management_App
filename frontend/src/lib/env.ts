import { z } from 'zod';

const envSchema = z.object({
  BACKEND_URL: z.string().url().default('http://127.0.0.1:8001'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  AUTH_COOKIE_SECURE: z.enum(['true', 'false']).default('false'),
  ENABLE_DEMO_LOGIN: z.enum(['true', 'false']).default('false'),
});

export const env = envSchema.parse({
  BACKEND_URL: process.env.BACKEND_URL || undefined,
  NODE_ENV: process.env.NODE_ENV || undefined,
  AUTH_COOKIE_SECURE: process.env.AUTH_COOKIE_SECURE || undefined,
  ENABLE_DEMO_LOGIN: process.env.ENABLE_DEMO_LOGIN || undefined,
});

