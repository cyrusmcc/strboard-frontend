import type { LiveEvent } from '~/live/bus.server';
import { servicesContext } from '~/server/services.server';
import { countStars } from '~/stars/queries.server';
import type { Route } from './+types/api.live';

const HEARTBEAT_MS = 25_000;

/**
 * Server-Sent Events: the live star count and a ping whenever someone sends a
 * star. One-way and plain HTTP, so it passes through Coolify's proxy without
 * the upgrade handling a WebSocket needs. The 2022 socket held a server
 * thread per tab; this holds nothing but a listener.
 */
export async function loader({ context, request }: Route.LoaderArgs) {
  const { db, live } = context.get(servicesContext);
  const total = await countStars(db);
  const encoder = new TextEncoder();
  let cleanup: () => void = () => undefined;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: LiveEvent) => {
        controller.enqueue(encoder.encode(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`));
      };
      send({ type: 'count', total });
      const heartbeat = setInterval(() => {
        controller.enqueue(encoder.encode(': keep-alive\n\n'));
      }, HEARTBEAT_MS);
      let open = true;
      const finish = () => {
        if (!open) return;
        open = false;
        cleanup();
        controller.close();
      };
      let unsubscribe: () => void = () => undefined;
      cleanup = () => {
        clearInterval(heartbeat);
        unsubscribe();
      };
      unsubscribe = live.subscribe(send, finish);
      request.signal.addEventListener('abort', finish);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
