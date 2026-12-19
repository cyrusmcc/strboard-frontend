/**
 * Fan-out of live events to every open sky. In-process: Strboard runs as a
 * single container, so one emitter reaches every connected browser.
 */
export type LiveEvent = { type: 'count'; total: number } | { type: 'new-star'; total: number };

type Listener = (event: LiveEvent) => void;

export class LiveBus {
  readonly #listeners = new Set<Listener>();

  subscribe(listener: Listener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  publish(event: LiveEvent): void {
    for (const listener of this.#listeners) listener(event);
  }

  get size(): number {
    return this.#listeners.size;
  }
}
