import { useState } from 'react';
import type { StarView } from '~/stars/rules';
import { fetchRandom } from './api';

const REFILL_BELOW = 3;

/**
 * The next few random stars, fetched ahead so a click opens one at once. The
 * 2022 board crashed when its batch ran out before the refetch landed; here a
 * click waits on the refill instead.
 */
class StarQueue {
  #stars: StarView[];
  #refill: Promise<void> | null = null;
  #seen = new Set<number>();

  constructor(initial: StarView[]) {
    this.#stars = [...initial];
  }

  #fill(): Promise<void> {
    this.#refill ??= fetchRandom()
      .then((batch) => {
        const fresh = (batch?.stars ?? []).filter((s) => !this.#seen.has(s.id));
        // Once everything has been seen, start the rotation again.
        this.#stars.push(...(fresh.length > 0 ? fresh : (batch?.stars ?? [])));
        if (fresh.length === 0) this.#seen.clear();
      })
      .finally(() => {
        this.#refill = null;
      });
    return this.#refill;
  }

  async take(): Promise<StarView | null> {
    if (this.#stars.length === 0) await this.#fill();
    const next = this.#stars.shift() ?? null;
    if (next) this.#seen.add(next.id);
    if (this.#stars.length < REFILL_BELOW) void this.#fill();
    return next;
  }
}

export function useStarQueue(initial: StarView[]): StarQueue {
  const [queue] = useState(() => new StarQueue(initial));
  return queue;
}
