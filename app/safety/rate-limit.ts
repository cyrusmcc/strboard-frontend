/**
 * A fixed-window counter per key. In memory, because Strboard runs as one
 * process; a second replica would need this moved to Postgres.
 */
export class RateLimiter {
  readonly #hits = new Map<string, { windowStart: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  /** Records an attempt and says whether it is allowed. */
  take(key: string, now: number): boolean {
    const entry = this.#hits.get(key);
    if (!entry || now - entry.windowStart >= this.windowMs) {
      this.#hits.set(key, { windowStart: now, count: 1 });
      this.#sweep(now);
      return true;
    }
    if (entry.count >= this.limit) return false;
    entry.count += 1;
    return true;
  }

  #sweep(now: number): void {
    if (this.#hits.size < 10_000) return;
    for (const [key, entry] of this.#hits) {
      if (now - entry.windowStart >= this.windowMs) this.#hits.delete(key);
    }
  }
}
