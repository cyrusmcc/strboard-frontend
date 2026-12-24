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
  readonly #enders = new Map<Listener, () => void>();
  #closed = false;

  /**
   * Joining or leaving tells every sky, the new one included, how many are open.
   * `end` is called if the bus closes while the listener is still subscribed.
   */
  subscribe(listener: Listener, end: () => void = () => undefined): () => void {
    if (this.#closed) {
      end();
      return () => undefined;
    }
    this.#listeners.add(listener);
    this.#enders.set(listener, end);
    this.#announceWatchers();
    return () => {
      this.#enders.delete(listener);
      if (this.#listeners.delete(listener)) this.#announceWatchers();
    };
  }

  publish(event: LiveEvent): void {
    for (const listener of this.#listeners) listener(event);
  }

  /**
   * Ends every open stream and refuses new ones. A stream left open would hold
   * the HTTP server's close, and the old container, until Docker kills it.
   */
  close(): void {
    this.#closed = true;
    const enders = [...this.#enders.values()];
    this.#listeners.clear();
    this.#enders.clear();
    for (const end of enders) end();
  }

  get size(): number {
    return this.#listeners.size;
  }

  #announceWatchers(): void {
    this.publish({ type: 'watchers', watching: this.#listeners.size });
  }
}
