import { servicesContext } from '~/server/services.server';
import { json } from '~/server/http.server';
import { randomStars } from '~/stars/queries.server';
import { RANDOM_BATCH } from '~/stars/rules';
import type { Route } from './+types/api.stars.random';

export async function loader({ context }: Route.LoaderArgs) {
  const { db } = context.get(servicesContext);
  return json(await randomStars(db, RANDOM_BATCH));
}
