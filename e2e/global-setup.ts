import { runMigrations } from '../tools/db/migrate';
import { E2E_DATABASE_URL } from '../playwright.config';

export default async function setup(): Promise<void> {
  await runMigrations(E2E_DATABASE_URL);
}
