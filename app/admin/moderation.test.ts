import { eq } from 'drizzle-orm';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { reports, stars } from '~/db/schema';
import { resetDb, seedStars, testServices } from '../../tools/test/harness';
import { decide, reviewQueue } from './moderation.server';
import { passwordMatches } from './session.server';

const services = testServices();

beforeEach(async () => {
  await resetDb(services);
});
afterAll(async () => {
  await services.close();
});

describe('review queue', () => {
  it('shows held stars and reported visible stars, not clean ones', async () => {
    const [held, reported] = await seedStars(services, [{ content: 'held star', status: 'held' }, { content: 'reported star' }, { content: 'clean star' }]);
    await services.db.insert(reports).values([
      { starId: reported, reason: 'mean' },
      { starId: reported, reason: 'has a name in it' },
    ]);
    const queue = await reviewQueue(services.db);
    expect(queue.map((q) => q.id).sort()).toEqual([held, reported].sort());
    expect(queue.find((q) => q.id === reported)?.openReports.sort()).toEqual(['has a name in it', 'mean']);
  });

  it('approving returns a star to the sky and closes its reports', async () => {
    const [id] = await seedStars(services, [{ content: 'held star', status: 'held' }]);
    await services.db.insert(reports).values({ starId: id, reason: 'mean' });
    await decide(services.db, id, 'approve', new Date());
    const [row] = await services.db.select().from(stars).where(eq(stars.id, id));
    expect(row?.status).toBe('visible');
    expect(await reviewQueue(services.db)).toEqual([]);
  });

  it('removing takes a star down but keeps it for replies and audit', async () => {
    const [id] = await seedStars(services, [{ content: 'bad star' }]);
    await decide(services.db, id, 'remove', new Date());
    const [row] = await services.db.select().from(stars).where(eq(stars.id, id));
    expect(row?.status).toBe('removed');
  });
});

describe('admin password', () => {
  it('matches only the exact password', () => {
    expect(passwordMatches('correct horse battery', 'correct horse battery')).toBe(true);
    expect(passwordMatches('correct horse', 'correct horse battery')).toBe(false);
    expect(passwordMatches('', 'correct horse battery')).toBe(false);
  });
});
