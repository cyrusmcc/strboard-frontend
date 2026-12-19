import { servicesContext } from '~/server/services.server';
import { json } from '~/server/http.server';
import type { Route } from './+types/api.challenge';

export async function loader({ context }: Route.LoaderArgs) {
  return json(await context.get(servicesContext).proof.issue(Date.now()));
}
