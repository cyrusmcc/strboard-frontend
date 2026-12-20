import { readEnv, type Env } from '~/server/env.server';

/** The database the Node and browser tests use. Never the dev database. */
export const TEST_DATABASE_URL = process.env.TEST_DATABASE_URL ?? 'postgres://postgres@localhost:5432/strboard_test';

export function testEnv(overrides: Partial<Record<keyof Env, string>> = {}): Env {
  return readEnv({
    DATABASE_URL: TEST_DATABASE_URL,
    APP_SECRET: 'test-secret-that-is-at-least-32-characters',
    POSTER_HASH_SALT: 'test-salt-16-chars',
    ADMIN_PASSWORD: 'correct horse battery',
    BLOCKED_WORDS: 'heck,darn',
    POW_COUNTER_MIN: '1',
    POW_COUNTER_MAX: '5',
    ...overrides,
  });
}
