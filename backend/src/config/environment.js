import { z } from 'zod';

const environmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(5000),
  MONGODB_URI: z.string().trim().min(1).optional(),
  CLIENT_URL: z.string().trim().url().default('http://localhost:5173'),
  CORS_ORIGINS: z.string().trim().optional(),
  JWT_ACCESS_SECRET: z.string().trim().optional(),
  JWT_REFRESH_SECRET: z.string().trim().optional(),
  JWT_ACCESS_TTL: z.string().trim().regex(/^[1-9]\d*[smhd]$/).default('15m'),
  JWT_REFRESH_TTL: z.string().trim().regex(/^[1-9]\d*[smhd]$/).default('7d'),
  BOOTSTRAP_SUPER_ADMIN_EMAIL: z.email().trim().toLowerCase().optional(),
}).superRefine((values, context) => {
  if (values.JWT_ACCESS_SECRET && values.JWT_ACCESS_SECRET === values.JWT_REFRESH_SECRET) {
    context.addIssue({ code: 'custom', path: ['JWT_REFRESH_SECRET'], message: 'Must differ from JWT_ACCESS_SECRET.' });
  }
  if (values.NODE_ENV === 'production') {
    if (!values.JWT_ACCESS_SECRET || values.JWT_ACCESS_SECRET.length < 32) {
      context.addIssue({
        code: 'custom',
        path: ['JWT_ACCESS_SECRET'],
        message: 'Must contain at least 32 characters in production.',
      });
    }
    if (!values.JWT_REFRESH_SECRET || values.JWT_REFRESH_SECRET.length < 32) {
      context.addIssue({
        code: 'custom',
        path: ['JWT_REFRESH_SECRET'],
        message: 'Must contain at least 32 characters in production.',
      });
    }
  }
});

export function validateEnvironment(values = process.env) {
  const result = environmentSchema.safeParse(values);

  if (!result.success) {
    const issues = result.error.issues
      .map(({ path, message }) => `${path.join('.')}: ${message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration. ${issues}`);
  }

  return result.data;
}
