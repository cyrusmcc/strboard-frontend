import { and, desc, eq, isNull, or, sql } from 'drizzle-orm';
import type { Db } from '~/db/client.server';
import { reports, stars } from '~/db/schema';

export interface QueueItem {
  id: number;
  content: string;
  status: 'visible' | 'held' | 'removed';
  holdReason: string | null;
  createdAt: string;
  openReports: string[];
}

/** Held stars, and visible stars with open reports, newest first. */
export async function reviewQueue(db: Db, limit = 100): Promise<QueueItem[]> {
  const open = db
    .select({
      starId: reports.starId,
      reasons: sql<string[]>`array_agg(${reports.reason} order by ${reports.createdAt} desc)`.as('reasons'),
    })
    .from(reports)
    .where(isNull(reports.resolvedAt))
    .groupBy(reports.starId)
    .as('open');

  const rows = await db
    .select({
      id: stars.id,
      content: stars.content,
      status: stars.status,
      holdReason: stars.holdReason,
      createdAt: stars.createdAt,
      reasons: open.reasons,
    })
    .from(stars)
    .leftJoin(open, eq(open.starId, stars.id))
    .where(or(eq(stars.status, 'held'), and(eq(stars.status, 'visible'), sql`${open.starId} is not null`)))
    .orderBy(desc(stars.createdAt))
    .limit(limit);

  return rows.map((r) => ({
    id: r.id,
    content: r.content,
    status: r.status,
    holdReason: r.holdReason,
    createdAt: r.createdAt.toISOString(),
    // A left join with no open reports gives null, whatever the column's type says.
    openReports: (r.reasons as string[] | null) ?? [],
  }));
}

export type Decision = 'approve' | 'remove';

/** Settles a star: it goes (back) into the sky or comes down, and its reports close. */
export async function decide(db: Db, starId: number, decision: Decision, now: Date): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .update(stars)
      .set({ status: decision === 'approve' ? 'visible' : 'removed', holdReason: null })
      .where(eq(stars.id, starId));
    await tx
      .update(reports)
      .set({ resolvedAt: now })
      .where(and(eq(reports.starId, starId), isNull(reports.resolvedAt)));
  });
}
