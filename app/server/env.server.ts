import { z } from 'zod';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  // Signs proof-of-work challenges and the admin session cookie.
  APP_SECRET: z.string().min(32, 'APP_SECRET must be at least 32 characters'),
  // Salts the daily poster hash.
  POSTER_HASH_SALT: z.string().min(16, 'POSTER_HASH_SALT must be at least 16 characters'),
  ADMIN_PASSWORD: z.string().min(12, 'ADMIN_PASSWORD must be at least 12 characters'),
  // Set to 1 behind Coolify's proxy so X-Forwarded-For is believed.
  TRUST_PROXY: z.enum(['0', '1']).default('0'),
  // The public origin, used in share links and social cards.
  PUBLIC_ORIGIN: z.url().default('http://localhost:5274'),
  // Words that hold a star for review, comma separated. Kept out of the repo.
  BLOCKED_WORDS: z.string().default(''),
  // Proof-of-work counter range; small in tests so they solve instantly.
  POW_COUNTER_MIN: z.coerce.number().int().positive().default(5_000),
  POW_COUNTER_MAX: z.coerce.number().int().positive().default(10_000),
});

export type Env = z.infer<typeof envSchema>;

export function readEnv(source: Record<string, string | undefined>): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const problems = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
    throw new Error(`Strboard is missing configuration:\n  ${problems.join('\n  ')}`);
  }
  return parsed.data;
}
