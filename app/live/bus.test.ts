import { describe, expect, it } from 'vitest';
import { LiveBus } from './bus.server';

describe('LiveBus', () => {
  it('reaches every listener and forgets one that unsubscribes', () => {
    const bus = new LiveBus();
    const a: number[] = [];
    const b: number[] = [];
    const stopA = bus.subscribe((e) => a.push(e.total));
    bus.subscribe((e) => b.push(e.total));
    bus.publish({ type: 'count', total: 1 });
    stopA();
    bus.publish({ type: 'new-star', total: 2 });
    expect(a).toEqual([1]);
    expect(b).toEqual([1, 2]);
    expect(bus.size).toBe(1);
  });
});
