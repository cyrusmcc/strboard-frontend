import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { sql } from 'drizzle-orm';
import { createDb } from '~/db/client.server';
import { stars } from '~/db/schema';
import { parseMessageCopy, toStars, type RestoredStar } from './legacy';

/**
 * Loads the 2022 backup into an empty database:
 *   DATABASE_URL=... npm run db:restore -- path/to/strboard-backup.sql
 * Accepts pg_dump's custom format (read through pg_restore) or a plain dump.
 */

function readDump(path: string): string {
  const head = readFileSync(path).subarray(0, 5).toString('latin1');
  if (head === 'PGDMP') return execFileSync('pg_restore', ['--data-only', '--table=message', '-f', '-', path], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  return readFileSync(path, 'utf8');
}

export async function restore(url: string, restored: RestoredStar[]): Promise<void> {
  const { db, close } = createDb(url);
  try {
    await db.transaction(async (tx) => {
      const [existing] = await tx.select({ n: sql<number>`count(*)::int` }).from(stars);
      if ((existing?.n ?? 0) > 0) throw new Error('The stars table is not empty; the restore only runs into a fresh database.');
      // Parents first would need a topological order; inserting without links
      // and then linking is simpler and the transaction hides the gap.
      for (let i = 0; i < restored.length; i += 500) {
        await tx.insert(stars).values(restored.slice(i, i + 500).map((s) => ({ ...s, replyToId: null })));
      }
      for (const s of restored) {
        if (s.replyToId !== null) await tx.update(stars).set({ replyToId: s.replyToId }).where(sql`${stars.id} = ${s.id}`);
      }
      await tx.execute(sql`select setval(pg_get_serial_sequence('stars', 'id'), (select max(id) from stars))`);
    });
  } finally {
    await close();
  }
}

if (import.meta.url === `file://${process.argv[1] ?? ''}`) {
  const url = process.env.DATABASE_URL;
  const path = process.argv[2];
  if (!url || !path) throw new Error('Usage: DATABASE_URL=... npm run db:restore -- <backup file>');
  const restored = toStars(parseMessageCopy(readDump(path)));
  await restore(url, restored);
  const held = restored.filter((s) => s.status === 'held').length;
  console.log(`restored ${String(restored.length)} stars (${String(held)} held for review), numbering continues from ${String(Math.max(...restored.map((s) => s.id)) + 1)}`);
}
