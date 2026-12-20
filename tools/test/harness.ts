import { solveChallenge } from 'altcha-lib';
import { deriveKey } from 'altcha-lib/algorithms/pbkdf2';
import { sql } from 'drizzle-orm';
import { stars } from '~/db/schema';
import type { Env } from '~/server/env.server';
import { createServices, type Services } from '~/server/services.server';
import { testEnv } from './env';

export function testServices(overrides: Partial<Record<keyof Env, string>> = {}): Services {
  return createServices(testEnv(overrides));
}

export async function resetDb(services: Services): Promise<void> {
  await services.db.execute(sql`truncate table reports, stars restart identity cascade`);
}

interface SeedRow {
  content: string;
  status?: 'visible' | 'held' | 'removed';
  replyToId?: number;
}

/** Inserts stars and returns their ids, one per row in the same order. */
export async function seedStars<const T extends readonly SeedRow[]>(services: Services, rows: T): Promise<{ [K in keyof T]: number }> {
  const created = await services.db
    .insert(stars)
    .values(rows.map((r) => ({ content: r.content, status: r.status ?? 'visible', replyToId: r.replyToId ?? null })))
    .returning({ id: stars.id });
  if (created.length !== rows.length) throw new Error('seed insert lost rows');
  return created.map((c) => c.id) as { [K in keyof T]: number };
}

/** Solves a real challenge from the server, as a browser would. */
export async function proofFor(services: Services): Promise<string> {
  const challenge = await services.proof.issue(Date.now());
  const solution = await solveChallenge({ challenge, deriveKey });
  if (!solution) throw new Error('could not solve test challenge');
  return Buffer.from(JSON.stringify({ challenge, solution })).toString('base64');
}

export function requestFrom(address: string): Request {
  return new Request('http://localhost/api/stars', { method: 'POST', headers: { 'x-forwarded-for': address } });
}
