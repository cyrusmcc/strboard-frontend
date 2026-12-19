import { and, count, desc, eq, sql } from 'drizzle-orm';
import { alias } from 'drizzle-orm/pg-core';
import type { Db } from '~/db/client.server';
import { stars, type Star } from '~/db/schema';
import type { RandomBatch, StarDetail, StarView } from './rules';

const MAX_REPLIES_SHOWN = 6;

const parent = alias(stars, 'parent');

function view(star: Star, replyTo: Pick<Star, 'id' | 'content'> | null): StarView {
  return {
    id: star.id,
    content: star.content,
    fromCreator: star.origin === 'creator',
    createdAt: star.createdAt.toISOString(),
    replyTo: replyTo ? { id: replyTo.id, content: replyTo.content } : null,
  };
}

function withVisibleParent(db: Db) {
  return db
    .select({ star: stars, parent: { id: parent.id, content: parent.content } })
    .from(stars)
    .leftJoin(parent, and(eq(stars.replyToId, parent.id), eq(parent.status, 'visible')));
}

export async function countStars(db: Db): Promise<number> {
  const [row] = await db.select({ n: count() }).from(stars).where(eq(stars.status, 'visible'));
  return row?.n ?? 0;
}

export async function randomStars(db: Db, limit: number): Promise<RandomBatch> {
  const rows = await withVisibleParent(db)
    .where(eq(stars.status, 'visible'))
    .orderBy(sql`random()`)
    .limit(limit);
  return {
    stars: rows.map((r) => view(r.star, r.parent)),
    total: await countStars(db),
  };
}

export async function findStar(db: Db, id: number): Promise<StarDetail | null> {
  const [row] = await withVisibleParent(db)
    .where(and(eq(stars.id, id), eq(stars.status, 'visible')))
    .limit(1);
  if (!row) return null;
  const visibleReplies = and(eq(stars.replyToId, id), eq(stars.status, 'visible'));
  const replies = await db
    .select({ id: stars.id, content: stars.content })
    .from(stars)
    .where(visibleReplies)
    .orderBy(desc(stars.createdAt))
    .limit(MAX_REPLIES_SHOWN);
  const [counted] = await db.select({ n: count() }).from(stars).where(visibleReplies);
  return { ...view(row.star, row.parent), replies, replyCount: counted?.n ?? replies.length };
}
