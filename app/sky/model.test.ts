import { describe, expect, it } from 'vitest';
import { createRng } from '~/lib/rng';
import { EDGE_PADDING, LINK_RADIUS, SkyModel } from './model';

const sky = (seed = 7, calm = false) => new SkyModel(createRng(seed), 800, 600, 40, calm);

describe('SkyModel', () => {
  it('replays identically from the same seed', () => {
    const a = sky();
    const b = sky();
    for (let i = 0; i < 300; i++) {
      a.step(1 / 60);
      b.step(1 / 60);
    }
    expect(a.stars).toEqual(b.stars);
  });

  it('drifts slowly, a few pixels a second', () => {
    const model = sky();
    const before = model.stars.map((s) => ({ x: s.x, y: s.y }));
    model.step(1);
    model.stars.forEach((s, i) => {
      const from = before[i];
      if (!from) throw new Error('star missing');
      const moved = Math.hypot(s.x - from.x, s.y - from.y);
      // Wrapping jumps a star across the sky; anything else stays a drift.
      if (moved < 100) expect(moved).toBeLessThanOrEqual(4.8 + 1e-9);
    });
  });

  it('wraps a star once it is fully off an edge', () => {
    const model = sky();
    const star = model.stars[0];
    if (!star) throw new Error('no star');
    star.x = -EDGE_PADDING - 0.1;
    star.speed = 0;
    model.step(0.001);
    expect(star.x).toBeGreaterThan(model.width);
  });

  it('pops a star and keeps the sky full', () => {
    const model = sky();
    const popped = model.pop(3);
    expect(popped).not.toBeNull();
    expect(model.stars).toHaveLength(40);
    expect(model.stars[3]?.age).toBe(0);
  });

  it('rings a constellation around the opened star and holds it still', () => {
    const model = sky();
    model.link({ x: 400, y: 300 }, [11, 12, 13]);
    const linked = model.stars.filter((s) => s.linkedId !== null);
    expect(linked.map((s) => s.linkedId)).toEqual([11, 12, 13]);
    for (const s of linked) expect(Math.hypot(s.x - 400, s.y - 300)).toBeCloseTo(LINK_RADIUS, 5);
    const before = linked.map((s) => [s.x, s.y]);
    model.step(1);
    expect(linked.map((s) => [s.x, s.y])).toEqual(before);
    const first = linked[0];
    if (!first) throw new Error('no linked star');
    expect(model.pop(model.stars.indexOf(first))).toBeNull();
    model.unlink();
    expect(model.stars.every((s) => s.linkedId === null)).toBe(true);
    expect(model.stars).toHaveLength(40);
  });

  it('moves calmer when reduced motion is asked for', () => {
    const fast = sky(3, false);
    const calm = sky(3, true);
    const top = (m: SkyModel) => Math.max(...m.stars.map((s) => s.speed));
    expect(top(calm)).toBeLessThan(top(fast) * 0.31);
  });
});
