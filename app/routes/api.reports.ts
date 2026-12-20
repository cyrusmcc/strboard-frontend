import { servicesContext } from '~/server/services.server';
import { actionResponse, methodNotAllowed, readJson } from '~/server/http.server';
import { reportStar } from '~/stars/actions.server';
import type { Route } from './+types/api.reports';

export async function action({ context, request }: Route.ActionArgs) {
  if (request.method !== 'POST') return methodNotAllowed();
  return actionResponse(await reportStar(context.get(servicesContext), await readJson(request), request, new Date()));
}
