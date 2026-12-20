import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { reports, stars } from '~/db/schema';
import { proofFor, requestFrom, resetDb, seedStars, testServices } from '../../tools/test/harness';
import { postStar, reportStar } from './actions.server';
import { countStars, findStar, randomStars } from './queries.server';

const services = testServices({ TRUST_PROXY: '1' });
const now = new Date('2027-01-02T12:00:00Z');

beforeEach(async () => {
  await resetDb(services);
});
afterAll(async () => {
  await services.close();
});

async function post(content: string, opts: { replyToId?: number | null; from?: string } = {}) {
  return postStar(services, { content, replyToId: opts.replyToId ?? null, proof: await proofFor(services) }, requestFrom(opts.from ?? '1.1.1.1'), now);
}

describe('reading stars', () => {
  it('only ever shows visible stars, with a visible parent attached', async () => {
    const [parent, hidden] = await seedStars(services, [{ content: 'the parent star' }, { content: 'a held star', status: 'held' }]);
    await seedStars(services, [{ content: 'a reply', replyToId: parent }, { content: 'reply to hidden', replyToId: hidden }]);

    const batch = await randomStars(services.db, 8);
    expect(batch.total).toBe(3);
    expect(batch.stars.map((s) => s.content).sort()).toEqual(['a reply', 'reply to hidden', 'the parent star']);
    expect(batch.stars.find((s) => s.content === 'a reply')?.replyTo).toEqual({ id: parent, content: 'the parent star' });
    expect(batch.stars.find((s) => s.content === 'reply to hidden')?.replyTo).toBeNull();
    expect(await findStar(services.db, hidden)).toBeNull();
  });

  it('lists the replies a star received', async () => {
    const [parent] = await seedStars(services, [{ content: 'what are you proud of?' }]);
    const [a, b] = await seedStars(services, [
      { content: 'finishing my degree', replyToId: parent },
      { content: 'learning to cook', replyToId: parent },
      { content: 'a held reply', replyToId: parent, status: 'held' },
    ]);
    const detail = await findStar(services.db, parent);
    expect(detail?.replies.map((r) => r.id).sort()).toEqual([a, b].sort());
    expect(detail?.replyCount).toBe(2);
  });

  it('counts every reply even when only the newest are listed', async () => {
    const [parent] = await seedStars(services, [{ content: 'which city are you from?' }]);
    const cities = ['lisbon', 'denver', 'taiz', 'victoria', 'halifax', 'cuernavaca', 'fort worth', 'sao paulo'];
    await seedStars(services, cities.map((c) => ({ content: `${c} here`, replyToId: parent })));
    const detail = await findStar(services.db, parent);
    expect(detail?.replies).toHaveLength(6);
    expect(detail?.replyCount).toBe(8);
  });
});

describe('sending a star', () => {
  it('puts a clean star in the sky and tells every open sky', async () => {
    const events: unknown[] = [];
    const stop = services.live.subscribe((e) => {
      if (e.type !== 'watchers') events.push(e);
    });
    const result = await post('the stars look lovely tonight');
    stop();
    expect(result).toMatchObject({ ok: true });
    expect(await countStars(services.db)).toBe(1);
    expect(events).toEqual([{ type: 'new-star', total: 1 }]);
  });

  it('numbers stars on from the highest number, even after a restore', async () => {
    await services.db.insert(stars).values({ id: 835, content: 'the last 2022 star' });
    await services.db.execute(`select setval(pg_get_serial_sequence('stars', 'id'), 835)`);
    const result = await post('the first star of 2027');
    expect(result).toEqual({ ok: true, id: 836 });
  });

  it('holds a star with a blocked word or personal details, and says nothing different', async () => {
    const events: unknown[] = [];
    const stop = services.live.subscribe((e) => {
      if (e.type !== 'watchers') events.push(e);
    });
    const rude = await post('well HECK this is a test', { from: '2.2.2.2' });
    const email = await post('write me at someone@example.com', { from: '3.3.3.3' });
    stop();
    expect(rude).toEqual({ ok: true });
    expect(email).toEqual({ ok: true });
    const rows = await services.db.select({ status: stars.status, reason: stars.holdReason }).from(stars);
    expect(rows).toEqual(expect.arrayContaining([{ status: 'held', reason: 'word list' }, { status: 'held', reason: 'email address' }]));
    expect(events).toEqual([]);
  });

  it('rejects a star without a fresh proof of work', async () => {
    const proof = await proofFor(services);
    const body = { content: 'reused proof star', replyToId: null, proof };
    expect(await postStar(services, body, requestFrom('4.4.4.4'), now)).toMatchObject({ ok: true });
    expect(await postStar(services, body, requestFrom('4.4.4.4'), now)).toMatchObject({ ok: false, status: 403 });
    expect(await postStar(services, { ...body, proof: 'bm90IGEgcHJvb2Y=' }, requestFrom('4.4.4.4'), now)).toMatchObject({ ok: false, status: 403 });
  });

  it('rejects stars that are too short or too long', async () => {
    expect(await post('short')).toMatchObject({ ok: false, status: 400 });
    expect(await post('x'.repeat(1001))).toMatchObject({ ok: false, status: 400 });
    expect(await post('        padded        ')).toMatchObject({ ok: false, status: 400 });
  });

  it('slows a burst from one sender without touching anyone else', async () => {
    for (let i = 0; i < 5; i++) expect(await post(`star number ${String(i)} here`, { from: '5.5.5.5' })).toMatchObject({ ok: true });
    expect(await post('one star too many', { from: '5.5.5.5' })).toMatchObject({ ok: false, status: 429 });
    expect(await post('someone else entirely', { from: '6.6.6.6' })).toMatchObject({ ok: true });
  });

  it('replies only to a star that is in the sky', async () => {
    const [visible, held] = await seedStars(services, [{ content: 'reply to me' }, { content: 'held one', status: 'held' }]);
    expect(await post('here is my reply', { replyToId: visible, from: '7.7.7.7' })).toMatchObject({ ok: true });
    expect(await post('reply to a held star', { replyToId: held, from: '7.7.7.7' })).toMatchObject({ ok: false, status: 404 });
  });

  it('never stores the sender address', async () => {
    await post('a perfectly normal star', { from: '203.0.113.9' });
    const [row] = await services.db.select().from(stars);
    expect(JSON.stringify(row)).not.toContain('203.0.113.9');
    expect(row?.posterHash).toMatch(/^[0-9a-f]{32}$/);
  });
});

describe('reporting a star', () => {
  async function report(starId: number, from: string) {
    return reportStar(services, { starId, reason: 'this is not nice', proof: await proofFor(services) }, requestFrom(from), now);
  }

  it('pulls a star for review after three different people report it', async () => {
    const [id] = await seedStars(services, [{ content: 'a questionable star' }]);
    await report(id, '8.8.8.1');
    await report(id, '8.8.8.1');
    await report(id, '8.8.8.2');
    let [row] = await services.db.select({ status: stars.status }).from(stars).where(eq(stars.id, id));
    expect(row?.status).toBe('visible');
    await report(id, '8.8.8.3');
    [row] = await services.db.select({ status: stars.status }).from(stars).where(eq(stars.id, id));
    expect(row?.status).toBe('held');
    expect(await services.db.select().from(reports)).toHaveLength(4);
  });

  it('refuses a report for a star that does not exist', async () => {
    expect(await report(999, '9.9.9.9')).toMatchObject({ ok: false, status: 404 });
  });
});
