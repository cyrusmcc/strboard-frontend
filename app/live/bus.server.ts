/**
 * Fan-out of live events to every open sky. In-process: Strboard runs as a
 * single container, so one emitter reaches every connected browser.
 */
export type LiveEvent =
  | { type: 'count'; total: number }
  | { type: 'new-star'; total: number }
  | { type: 'watchers'; watching: number };

type Listener = (event: LiveEvent) => void;

export class LiveBus {
  readonly #listeners = new Set<Listener>();

  /** Joining or leaving tells every sky, the new one included, how many are open. */
  subscribe(listener: Listener): () => void {
    this.#listeners.add(listener);
    this.#announceWatchers();
    return () => {
      if (this.#listeners.delete(listener)) this.#announceWatchers();
    };
  }

  publish(event: LiveEvent): void {
    for (const listener of this.#listeners) listener(event);
  }

  get size(): number {
    return this.#listeners.size;
  }

  #announceWatchers(): void {
    this.publish({ type: 'watchers', watching: this.#listeners.size });
  }
}
