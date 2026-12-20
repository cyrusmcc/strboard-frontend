import { test as base, expect, type Page } from '@playwright/test';
import postgres from 'postgres';
import { E2E_DATABASE_URL } from '../playwright.config';

/**
 * A small known sky: a question with two answers, a held star that must never
 * show, and a creator star. Reset before every test.
 */
export const SEED = [
  { id: 1, content: 'Reply with which city you are from!', origin: 'creator', status: 'visible', reply_to_id: null },
  { id: 2, content: 'Denver, and the mountains are lovely', origin: 'visitor', status: 'visible', reply_to_id: 1 },
  { id: 3, content: 'Lisbon. Come for the custard tarts', origin: 'visitor', status: 'visible', reply_to_id: 1 },
  { id: 4, content: 'this one is held and must never be seen', origin: 'visitor', status: 'held', reply_to_id: null },
] as const;

export async function resetSky(): Promise<void> {
  const sql = postgres(E2E_DATABASE_URL, { max: 1, onnotice: () => undefined });
  try {
    await sql`truncate table reports, stars restart identity cascade`;
    for (const s of SEED) {
      await sql`insert into stars (id, content, origin, status, reply_to_id) values (${s.id}, ${s.content}, ${s.origin}, ${s.status}, ${s.reply_to_id})`;
    }
    await sql`select setval(pg_get_serial_sequence('stars', 'id'), 4)`;
  } finally {
    await sql.end();
  }
}

export async function openSky(page: Page): Promise<void> {
  await page.goto('/?seed=1234');
  await page.waitForFunction(() => window.__strboard?.ready() === true, null, { timeout: 30_000 });
}

/** Clicks the nth star of the sky where it really is on the canvas. */
export async function clickStar(page: Page, index: number, linked = false): Promise<void> {
  const stars = await page.evaluate(() => window.__strboard?.stars() ?? []);
  const target = stars.filter((s) => (s.linkedId !== null) === linked)[index];
  if (!target) throw new Error(`no ${linked ? 'linked ' : ''}star at ${String(index)}`);
  await page.mouse.click(target.x, target.y);
}

let sender = 0;

/**
 * Every test posts from its own made-up address, so rate limits never leak
 * between tests. Each project runs in its own worker with this counter back at
 * zero, so the worker's index is part of the address too.
 */
export const test = base.extend<{ sender: undefined }>({
  sender: [
    async ({ context }, use, testInfo) => {
      sender += 1;
      const worker = testInfo.workerIndex;
      const address = `10.${String(Math.floor(worker / 256) % 256)}.${String(worker % 256)}.${String(sender % 256)}`;
      await context.setExtraHTTPHeaders({ 'x-forwarded-for': address });
      await use(undefined);
    },
    { auto: true },
  ],
});

/** As `test`, starting each test on a freshly seeded sky. */
export const skyTest = test.extend<{ sky: undefined }>({
  sky: [
    async ({ page }, use) => {
      await resetSky();
      await openSky(page);
      await use(undefined);
    },
    { auto: true },
  ],
});

export { expect };
