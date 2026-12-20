import { renderCard } from '~/share/card.server';
import { servicesContext } from '~/server/services.server';
import { findStar } from '~/stars/queries.server';
import type { Route } from './+types/card.$id';

export async function loader({ context, params }: Route.LoaderArgs) {
  const id = Number(params.id);
  const star = Number.isSafeInteger(id) && id > 0 ? await findStar(context.get(servicesContext).db, id) : null;
  if (params.id !== 'sky' && !star) return new Response('No such star', { status: 404 });
  const png = await renderCard(star);
  return new Response(new Uint8Array(png), {
    headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=3600' },
  });
}
