import { servicesContext } from '~/server/services.server';
import { json } from '~/server/http.server';
import { findStar } from '~/stars/queries.server';
import type { Route } from './+types/api.stars.$id';

export async function loader({ context, params }: Route.LoaderArgs) {
  const id = Number(params.id);
  if (!Number.isSafeInteger(id) || id <= 0) return json({ error: 'No such star' }, { status: 404 });
  const star = await findStar(context.get(servicesContext).db, id);
  return star ? json(star) : json({ error: 'No such star' }, { status: 404 });
}
