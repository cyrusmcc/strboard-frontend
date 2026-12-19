import { useEffect, useRef, useState } from 'react';

export interface Live {
  total: number;
  /** Skies open right now, this one included; null until the server has said. */
  watching: number | null;
  /** How many stars have arrived since this page opened. */
  arrivals: number;
}

/**
 * The live star count, how many skies are open, and a callback whenever anyone
 * sends a star. Reconnects on its own (EventSource does) after a dropped
 * connection or a deploy.
 */
export function useLive(initialTotal: number, onNewStar: () => void): Live {
  const [live, setLive] = useState<Live>({ total: initialTotal, watching: null, arrivals: 0 });
  const handler = useRef(onNewStar);

  useEffect(() => {
    handler.current = onNewStar;
  });

  useEffect(() => {
    const source = new EventSource('/api/live');
    const read = (e: MessageEvent) => JSON.parse(String(e.data)) as { total: number; watching: number };
    source.addEventListener('count', (e) => {
      const { total } = read(e);
      setLive((l) => ({ ...l, total }));
    });
    source.addEventListener('new-star', (e) => {
      const { total } = read(e);
      setLive((l) => ({ ...l, total, arrivals: l.arrivals + 1 }));
      handler.current();
    });
    source.addEventListener('watchers', (e) => {
      const { watching } = read(e);
      setLive((l) => ({ ...l, watching }));
    });
    return () => {
      source.close();
    };
  }, []);

  return live;
}
