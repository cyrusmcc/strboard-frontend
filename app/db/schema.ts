import { sql } from 'drizzle-orm';
import {
  bigint,
  check,
  foreignKey,
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

/**
 * visible: in the sky. held: waiting for a person to look (auto-flagged by the
 * safety screen or by reports). removed: taken down; kept so replies to it
 * still resolve and a takedown can be audited.
 */
export const starStatus = pgEnum('star_status', ['visible', 'held', 'removed']);

/** creator: the seed stars Cyrus wrote in 2022, shown with a small mark. */
export const starOrigin = pgEnum('star_origin', ['visitor', 'creator']);

export const stars = pgTable(
  'stars',
  {
    // The star number people see ("Star #123"). Restored stars keep theirs;
    // new ones continue from the identity sequence, so two posts at the same
    // moment can never share a number.
    id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
    content: text('content').notNull(),
    replyToId: bigint('reply_to_id', { mode: 'number' }),
    status: starStatus('status').notNull().default('visible'),
    origin: starOrigin('origin').notNull().default('visitor'),
    holdReason: varchar('hold_reason', { length: 120 }),
    // A salted hash of the poster's address that rotates daily. Enough to rate
    // limit and to clear a burst of abuse; never the address itself.
    posterHash: varchar('poster_hash', { length: 64 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({ columns: [t.replyToId], foreignColumns: [t.id] }),
    index('stars_status_idx').on(t.status),
    index('stars_reply_to_idx').on(t.replyToId),
    check('stars_content_not_blank', sql`length(btrim(${t.content})) > 0`),
  ],
);

export const reports = pgTable(
  'reports',
  {
    id: bigint('id', { mode: 'number' }).primaryKey().generatedByDefaultAsIdentity(),
    starId: bigint('star_id', { mode: 'number' })
      .notNull()
      .references(() => stars.id),
    reason: varchar('reason', { length: 500 }).notNull(),
    reporterHash: varchar('reporter_hash', { length: 64 }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    resolvedAt: timestamp('resolved_at', { withTimezone: true }),
  },
  (t) => [index('reports_star_idx').on(t.starId)],
);

export type Star = typeof stars.$inferSelect;
export type Report = typeof reports.$inferSelect;
