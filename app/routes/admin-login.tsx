import { data, Form, redirect } from 'react-router';
import { isAdmin, passwordMatches, signIn } from '~/admin/session.server';
import { clientAddress, posterHash } from '~/safety/poster-hash.server';
import { servicesContext } from '~/server/services.server';
import type { Route } from './+types/admin-login';

export const meta: Route.MetaFunction = () => [{ title: 'Strboard inspectors' }, { name: 'robots', content: 'noindex' }];

export async function loader({ context, request }: Route.LoaderArgs) {
  if (await isAdmin(context.get(servicesContext), request)) throw redirect('/admin');
  return null;
}

export async function action({ context, request }: Route.ActionArgs) {
  const services = context.get(servicesContext);
  const now = new Date();
  const who = posterHash(clientAddress(request, services.env.TRUST_PROXY === '1'), services.env.POSTER_HASH_SALT, now);
  if (!services.loginLimit.take(who, now.getTime())) {
    return data({ error: 'Too many tries. Wait a few minutes.' }, { status: 429 });
  }
  const form = await request.formData();
  const password = form.get('password');
  if (typeof password !== 'string' || !passwordMatches(password, services.env.ADMIN_PASSWORD)) {
    return data({ error: 'That is not the password.' }, { status: 401 });
  }
  return signIn(services, request);
}

export default function AdminLogin({ actionData }: Route.ComponentProps) {
  return (
    <main className="flex h-full items-center justify-center p-6">
      <Form method="post" className="flex w-full max-w-xs flex-col gap-3 font-techna">
        <h1 className="font-display text-3xl">Star inspectors</h1>
        <label htmlFor="password" className="text-sm text-haze">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="rounded-bubble border border-ink bg-void p-2 text-snow focus:border-star-teal focus:outline-none" />
        <button type="submit" className="rounded-card bg-snow py-1.5 text-void hover:bg-star-teal">
          Sign in
        </button>
        {actionData?.error && (
          <p role="alert" className="text-sm text-star-gold">
            {actionData.error}
          </p>
        )}
      </Form>
    </main>
  );
}
