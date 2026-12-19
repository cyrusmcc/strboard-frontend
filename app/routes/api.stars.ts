import { servicesContext } from '~/server/services.server';
import { actionResponse, methodNotAllowed, readJson } from '~/server/http.server';
import { postStar } from '~/stars/actions.server';
import type { Route } from './+types/api.stars';

export async function action({ context, request }: Route.ActionArgs) {
  if (request.method !== 'POST') return methodNotAllowed();
  return actionResponse(await postStar(context.get(servicesContext), await readJson(request), request, new Date()));
}
