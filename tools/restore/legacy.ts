/**
 * Reads the 2022 Strboard database (a pg_dump of the Kotlin backend's
 * `message` table) and turns it into rows for the new `stars` table.
 *
 * What changes on the way:
 * - The star number people saw becomes the star's id, so "Star #42" stays 42.
 *   Replies are re-pointed from the old internal ids to those numbers.
 * - The poster's IP address (`request_addr`) is dropped. It was stored against
 *   the old privacy policy's word and is never carried forward.
 * - Flagged stars come back held for review, not deleted.
 * - Empty messages are skipped; a reply to one is kept as a plain star.
 */

export interface LegacyMessage {
  id: number;
  datePosted: number;
  flagged: boolean;
  initial: boolean;
  deleted: boolean;
  content: string | null;
  starNumber: number;
  replyToId: number | null;
}

export interface RestoredStar {
  id: number;
  content: string;
  replyToId: number | null;
  status: 'visible' | 'held' | 'removed';
  origin: 'visitor' | 'creator';
  holdReason: string | null;
  createdAt: Date;
}

const ESCAPES: Record<string, string> = { b: '\b', f: '\f', n: '\n', r: '\r', t: '\t', v: '\v', '\\': '\\' };

/** One field of PostgreSQL's COPY text format. `\N` is null. */
export function decodeCopyField(raw: string): string | null {
  if (raw === '\\N') return null;
  return raw.replace(/\\(?:([0-7]{1,3})|x([0-9a-fA-F]{1,2})|(.))/g, (_m, oct?: string, hex?: string, ch?: string) => {
    if (oct) return String.fromCharCode(parseInt(oct, 8));
    if (hex) return String.fromCharCode(parseInt(hex, 16));
    return ESCAPES[ch ?? ''] ?? ch ?? '';
  });
}

/** Pulls the `message` table's rows out of a plain-text dump. */
export function parseMessageCopy(dump: string): LegacyMessage[] {
  const header = /^COPY public\.message \(([^)]*)\) FROM stdin;$/m.exec(dump);
  if (!header?.[1]) throw new Error('No COPY block for public.message in this dump');
  const columns = header[1].split(',').map((c) => c.trim());
  const start = header.index + header[0].length + 1;
  const end = dump.indexOf('\n\\.', start - 1);
  const body = dump.slice(start, end === -1 ? undefined : end);
  if (body.trim() === '') return [];

  const at = (name: string) => {
    const i = columns.indexOf(name);
    if (i === -1) throw new Error(`Dump has no ${name} column`);
    return i;
  };
  const col = {
    id: at('id'),
    datePosted: at('date_posted'),
    flagged: at('flagged_content'),
    initial: at('initial_message'),
    deleted: at('is_deleted'),
    content: at('message_content'),
    starNumber: at('star_number'),
    replyTo: at('reply_to_id'),
  };

  return body.split('\n').map((line) => {
    const f = line.split('\t').map(decodeCopyField);
    const num = (i: number) => Number(f[i]);
    return {
      id: num(col.id),
      datePosted: num(col.datePosted),
      flagged: f[col.flagged] === 't',
      initial: f[col.initial] === 't',
      deleted: f[col.deleted] === 't',
      content: f[col.content] ?? null,
      starNumber: num(col.starNumber),
      replyToId: f[col.replyTo] === null ? null : num(col.replyTo),
    };
  });
}

export function toStars(messages: readonly LegacyMessage[]): RestoredStar[] {
  const kept = messages.filter((m) => (m.content ?? '').trim().length > 0);
  const numberOf = new Map(kept.map((m) => [m.id, m.starNumber]));
  return kept
    .map((m) => ({
      id: m.starNumber,
      content: (m.content ?? '').trim(),
      replyToId: m.replyToId === null ? null : (numberOf.get(m.replyToId) ?? null),
      status: m.deleted ? ('removed' as const) : m.flagged ? ('held' as const) : ('visible' as const),
      origin: m.initial ? ('creator' as const) : ('visitor' as const),
      holdReason: m.flagged && !m.deleted ? 'flagged in 2022' : null,
      createdAt: new Date(m.datePosted),
    }))
    .sort((a, b) => a.id - b.id);
}
