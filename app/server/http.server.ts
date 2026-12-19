import type { ActionResult } from '~/stars/actions.server';

export function json(body: unknown, init?: ResponseInit): Response {
  const headers = new Headers(init?.headers);
  headers.set('Cache-Control', 'no-store');
  return Response.json(body, { ...init, headers });
}

export function actionResponse(result: ActionResult): Response {
  return result.ok ? json(result, { status: 201 }) : json({ error: result.error }, { status: result.status });
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function methodNotAllowed(): Response {
  return json({ error: 'Method not allowed' }, { status: 405 });
}
