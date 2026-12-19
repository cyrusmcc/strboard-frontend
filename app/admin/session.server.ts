import { timingSafeEqual, createHash } from 'node:crypto';
import { createCookieSessionStorage, redirect } from 'react-router';
import type { Services } from '~/server/services.server';

const SESSION_HOURS = 12;

function storage(services: Services) {
  return createCookieSessionStorage<{ admin: true }>({
    cookie: {
      name: '__strboard_admin',
      httpOnly: true,
      sameSite: 'strict',
      // Not '/admin': React Router fetches loader data from '/admin.data',
      // which a cookie scoped to the '/admin' path is never sent to.
      path: '/',
      secure: services.env.PUBLIC_ORIGIN.startsWith('https://'),
      secrets: [services.env.APP_SECRET],
      maxAge: SESSION_HOURS * 60 * 60,
    },
  });
}

// Hashing both sides first gives equal-length buffers, so the comparison is
// constant time whatever the guess's length.
export function passwordMatches(guess: string, actual: string): boolean {
  const a = createHash('sha256').update(guess).digest();
  const b = createHash('sha256').update(actual).digest();
  return timingSafeEqual(a, b);
}

export async function isAdmin(services: Services, request: Request): Promise<boolean> {
  const session = await storage(services).getSession(request.headers.get('Cookie'));
  return session.get('admin') === true;
}

export async function requireAdmin(services: Services, request: Request): Promise<void> {
  if (!(await isAdmin(services, request))) throw redirect('/admin/login');
}

export async function signIn(services: Services, request: Request): Promise<Response> {
  const store = storage(services);
  const session = await store.getSession(request.headers.get('Cookie'));
  session.set('admin', true);
  return redirect('/admin', { headers: { 'Set-Cookie': await store.commitSession(session) } });
}

export async function signOut(services: Services, request: Request): Promise<Response> {
  const store = storage(services);
  const session = await store.getSession(request.headers.get('Cookie'));
  return redirect('/', { headers: { 'Set-Cookie': await store.destroySession(session) } });
}
