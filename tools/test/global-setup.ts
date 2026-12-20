import postgres from 'postgres';
import { runMigrations } from '../db/migrate';
import { TEST_DATABASE_URL } from './env';

/**
 * Brings the test database to the current schema before any test runs. Fails
 * loudly when Postgres is not reachable: these tests exercise real SQL, and a
 * skipped database test proves nothing.
 */
export default async function setup(): Promise<void> {
  const probe = postgres(TEST_DATABASE_URL, { max: 1, connect_timeout: 5, onnotice: () => undefined });
  try {
    await probe`select 1`;
  } catch (cause) {
    throw new Error(`Tests need Postgres at ${TEST_DATABASE_URL} (set TEST_DATABASE_URL, or see docs/SETUP.md).`, { cause });
  } finally {
    await probe.end();
  }
  await runMigrations(TEST_DATABASE_URL);
}
