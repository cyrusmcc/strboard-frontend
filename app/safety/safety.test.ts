import { describe, expect, it } from 'vitest';
import { clientAddress, posterHash } from './poster-hash.server';
import { RateLimiter } from './rate-limit';
import { compileWordList, screenStar } from './screen';

describe('screenStar', () => {
  const words = compileWordList(['heck', 'dang it']);

  it('lets ordinary stars through', () => {
    for (const text of ['I am Danny Devito. There is no denying it.', 'Reply with which city you are from!', 'Canada owns the moon', 'my score was 9 out of 10 on 3 tests']) {
      expect(screenStar(text, words)).toEqual({ hold: false, reason: null });
    }
  });

  it('holds blocked words, links and personal details', () => {
    expect(screenStar('oh HECK no', words).reason).toBe('word list');
    expect(screenStar('dang it all', words).reason).toBe('word list');
    expect(screenStar('see https://example.com now', words).reason).toBe('link');
    expect(screenStar('visit mysite.io for more', words).reason).toBe('link');
    expect(screenStar('mail me: a.b@example.org', words).reason).toBe('email address');
    expect(screenStar('call 555 123 4567 tonight', words).reason).toBe('phone number');
    expect(screenStar('follow @someone_cool', words).reason).toBe('social handle');
  });

  it('matches a word from its start, so it never fires inside another word', () => {
    const list = compileWordList(['ass', 'spic']);
    expect(screenStar('what an asshole', list).reason).toBe('word list');
    expect(screenStar('a classic, suspicious grass', list).hold).toBe(false);
  });

  it('treats an empty word list as no word list', () => {
    expect(compileWordList(['', '  '])).toBeNull();
    expect(screenStar('anything at all', null).hold).toBe(false);
  });

  it('escapes words so they match literally', () => {
    expect(screenStar('a+b', compileWordList(['a+b'])).hold).toBe(true);
    expect(screenStar('aab', compileWordList(['a+b'])).hold).toBe(false);
  });
});

describe('RateLimiter', () => {
  it('allows the limit per window and resets after it', () => {
    const limiter = new RateLimiter(2, 1000);
    expect([limiter.take('a', 0), limiter.take('a', 10), limiter.take('a', 20)]).toEqual([true, true, false]);
    expect(limiter.take('b', 20)).toBe(true);
    expect(limiter.take('a', 1000)).toBe(true);
  });
});

describe('posterHash', () => {
  it('is stable within a day, changes the next day, and hides the address', () => {
    const day1 = posterHash('203.0.113.9', 'salt-salt-salt-salt', new Date('2027-01-01T01:00:00Z'));
    const later = posterHash('203.0.113.9', 'salt-salt-salt-salt', new Date('2027-01-01T23:00:00Z'));
    const day2 = posterHash('203.0.113.9', 'salt-salt-salt-salt', new Date('2027-01-02T01:00:00Z'));
    expect(later).toBe(day1);
    expect(day2).not.toBe(day1);
    expect(day1).not.toContain('203');
  });

  it('believes X-Forwarded-For only behind a trusted proxy', () => {
    const req = new Request('http://x', { headers: { 'x-forwarded-for': '198.51.100.7, 10.0.0.1' } });
    expect(clientAddress(req, true)).toBe('198.51.100.7');
    expect(clientAddress(req, false)).toBe('direct');
  });
});
