import { useEffect, useRef, useState } from 'react';

/**
 * The live star count, and a callback whenever anyone sends a star. Reconnects
 * on its own (EventSource does) after a dropped connection or a deploy.
 */
export function useLive(initialTotal: number, onNewStar: () => void): number {
  const [total, setTotal] = useState(initialTotal);
  const handler = useRef(onNewStar);

  useEffect(() => {
    handler.current = onNewStar;
  });

  useEffect(() => {
    const source = new EventSource('/api/live');
    const read = (e: MessageEvent) => (JSON.parse(String(e.data)) as { total: number }).total;
    source.addEventListener('count', (e) => {
      setTotal(read(e));
    });
    source.addEventListener('new-star', (e) => {
      setTotal(read(e));
      handler.current();
    });
    return () => {
      source.close();
    };
  }, []);

  return total;
}
