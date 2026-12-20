import { redirect } from 'react-router';
import { signOut } from '~/admin/session.server';
import { servicesContext } from '~/server/services.server';
import type { Route } from './+types/admin-logout';

export function loader() {
  return redirect('/admin');
}

export async function action({ context, request }: Route.ActionArgs) {
  return signOut(context.get(servicesContext), request);
}
