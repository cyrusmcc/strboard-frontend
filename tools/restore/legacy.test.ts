import { describe, expect, it } from 'vitest';
import { decodeCopyField, parseMessageCopy, toStars } from './legacy';

// Shaped like the real 2022 dump (column order, escapes, a reply pointing at an
// internal id that differs from its star number), with made-up content.
const DUMP = [
  'SET client_encoding = \'UTF8\';',
  'COPY public.message (id, date_posted, flagged_content, initial_message, is_deleted, message_content, request_addr, star_number, reply_to_id) FROM stdin;',
  '2\t1659817882236\tf\tt\tf\tCanada owns the moon\t10.0.0.1\t2\t\\N',
  '7\t1659817990000\tf\tf\tf\tline one\\nline two\\ttabbed\t10.0.0.2\t6\t2',
  '9\t1659818000000\tt\tf\tf\tsomething rude\t10.0.0.3\t8\t7',
  '10\t1659818100000\tf\tf\tf\t\t10.0.0.4\t9\t\\N',
  '11\t1659818200000\tf\tf\tf\treplying to an empty one\t10.0.0.5\t10\t10',
  '\\.',
  '',
  'COPY public.report (id, reason, reported_message_id, message_id) FROM stdin;',
  '\\.',
].join('\n');

describe('decodeCopyField', () => {
  it('reads nulls and escapes', () => {
    expect(decodeCopyField('\\N')).toBeNull();
    expect(decodeCopyField('a\\\\b\\nc\\t')).toBe('a\\b\nc\t');
    expect(decodeCopyField('\\101\\x42')).toBe('AB');
  });
});

describe('restoring the 2022 stars', () => {
  const stars = toStars(parseMessageCopy(DUMP));

  it('keeps star numbers as ids and re-points replies to them', () => {
    expect(stars.map((s) => s.id)).toEqual([2, 6, 8, 10]);
    expect(stars.find((s) => s.id === 6)?.replyToId).toBe(2);
    expect(stars.find((s) => s.id === 8)?.replyToId).toBe(6);
  });

  it('decodes multi-line content', () => {
    expect(stars.find((s) => s.id === 6)?.content).toBe('line one\nline two\ttabbed');
  });

  it('holds flagged stars and marks the creator seed stars', () => {
    expect(stars.find((s) => s.id === 8)).toMatchObject({ status: 'held', holdReason: 'flagged in 2022' });
    expect(stars.find((s) => s.id === 2)?.origin).toBe('creator');
  });

  it('skips empty messages and keeps their replies as plain stars', () => {
    expect(stars.some((s) => s.id === 9)).toBe(false);
    expect(stars.find((s) => s.id === 10)?.replyToId).toBeNull();
  });

  it('carries no address anywhere', () => {
    expect(JSON.stringify(stars)).not.toMatch(/10\.0\.0\./);
  });

  it('keeps the original posting time', () => {
    expect(stars[0]?.createdAt.toISOString()).toBe('2022-08-06T20:31:22.236Z');
  });
});
