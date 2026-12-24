import { describe, expect, it } from 'vitest';
import { LiveBus, type LiveEvent } from './bus.server';

const totals = (events: LiveEvent[]) => events.flatMap((e) => (e.type === 'watchers' ? [] : [e.total]));
const watching = (events: LiveEvent[]) => events.flatMap((e) => (e.type === 'watchers' ? [e.watching] : []));

describe('LiveBus', () => {
  it('reaches every listener and forgets one that unsubscribes', () => {
    const bus = new LiveBus();
    const a: LiveEvent[] = [];
    const b: LiveEvent[] = [];
    const stopA = bus.subscribe((e) => a.push(e));
    bus.subscribe((e) => b.push(e));
    bus.publish({ type: 'count', total: 1 });
    stopA();
    bus.publish({ type: 'new-star', total: 2 });
    expect(totals(a)).toEqual([1]);
    expect(totals(b)).toEqual([1, 2]);
    expect(bus.size).toBe(1);
  });

  it('tells every open sky how many skies are open as they come and go', () => {
    const bus = new LiveBus();
    const a: LiveEvent[] = [];
    const b: LiveEvent[] = [];
    bus.subscribe((e) => a.push(e));
    const stopB = bus.subscribe((e) => b.push(e));
    stopB();
    stopB();
    expect(watching(a)).toEqual([1, 2, 1]);
    expect(watching(b)).toEqual([2]);
  });

  it('ends every open stream on close and ends any that join after', () => {
    const bus = new LiveBus();
    const ended: string[] = [];
    bus.subscribe(() => undefined, () => ended.push('a'));
    const stopB = bus.subscribe(() => undefined, () => ended.push('b'));
    stopB();
    bus.close();
    bus.subscribe(() => undefined, () => ended.push('late'));
    bus.publish({ type: 'count', total: 1 });
    expect(ended).toEqual(['a', 'late']);
    expect(bus.size).toBe(0);
  });
});
