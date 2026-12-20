import { sql } from 'drizzle-orm';
import { servicesContext } from '~/server/services.server';
import { json } from '~/server/http.server';
import type { Route } from './+types/api.health';

export async function loader({ context }: Route.LoaderArgs) {
  try {
    await context.get(servicesContext).db.execute(sql`select 1`);
    return json({ ok: true });
  } catch {
    return json({ ok: false }, { status: 503 });
  }
}
