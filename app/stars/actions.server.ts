import { and, eq, isNull, sql } from 'drizzle-orm';
import { reports, stars } from '~/db/schema';
import { clientAddress, posterHash } from '~/safety/poster-hash.server';
import { REPORTS_TO_HOLD, screenStar } from '~/safety/screen';
import type { Services } from '~/server/services.server';
import { countStars } from './queries.server';
import { newReportSchema, newStarSchema } from './rules';

export type ActionResult =
  | { ok: true; id?: number }
  | { ok: false; status: 400 | 403 | 404 | 429; error: string };

function invalid(error: string): ActionResult {
  return { ok: false, status: 400, error };
}

function requester(services: Services, request: Request, now: Date): string {
  const address = clientAddress(request, services.env.TRUST_PROXY === '1');
  return posterHash(address, services.env.POSTER_HASH_SALT, now);
}

export async function postStar(services: Services, body: unknown, request: Request, now: Date): Promise<ActionResult> {
  const parsed = newStarSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? 'That star did not make sense.');
  const { content, replyToId, proof } = parsed.data;

  if (!(await services.proof.redeem(proof, now.getTime()))) {
    return { ok: false, status: 403, error: 'Your star got lost on the way. Try sending it again.' };
  }
  const hash = requester(services, request, now);
  if (!services.postLimit.take(hash, now.getTime())) {
    return { ok: false, status: 429, error: 'Easy there, space cowboy. Give the sky a few minutes.' };
  }
  if (replyToId !== null) {
    const [target] = await services.db
      .select({ id: stars.id })
      .from(stars)
      .where(and(eq(stars.id, replyToId), eq(stars.status, 'visible')));
    if (!target) return { ok: false, status: 404, error: 'That star has drifted out of reach.' };
  }

  const screen = screenStar(content, services.blockedWords);
  const [created] = await services.db
    .insert(stars)
    .values({
      content,
      replyToId,
      status: screen.hold ? 'held' : 'visible',
      holdReason: screen.reason,
      posterHash: hash,
    })
    .returning({ id: stars.id });

  if (!screen.hold) {
    services.live.publish({ type: 'new-star', total: await countStars(services.db) });
  }
  // A held star still gets a success: the poster is never told the screen
  // caught it, so it cannot be probed by rewording.
  return screen.hold || !created ? { ok: true } : { ok: true, id: created.id };
}

export async function reportStar(services: Services, body: unknown, request: Request, now: Date): Promise<ActionResult> {
  const parsed = newReportSchema.extend({ proof: newStarSchema.shape.proof }).safeParse(body);
  if (!parsed.success) return invalid(parsed.error.issues[0]?.message ?? 'That report did not make sense.');
  const { starId, reason, proof } = parsed.data;

  if (!(await services.proof.redeem(proof, now.getTime()))) {
    return { ok: false, status: 403, error: 'Your report got lost on the way. Try again.' };
  }
  const hash = requester(services, request, now);
  if (!services.reportLimit.take(hash, now.getTime())) {
    return { ok: false, status: 429, error: 'The inspectors have your reports. Give them a moment.' };
  }

  return services.db.transaction(async (tx) => {
    const [star] = await tx.select({ id: stars.id, status: stars.status }).from(stars).where(eq(stars.id, starId)).for('update');
    if (!star || star.status === 'removed') return { ok: false, status: 404, error: 'That star has drifted out of reach.' } as const;

    await tx.insert(reports).values({ starId, reason, reporterHash: hash });
    const [distinct] = await tx
      .select({ n: sql<number>`count(distinct coalesce(${reports.reporterHash}, ${reports.id}::text))::int` })
      .from(reports)
      .where(and(eq(reports.starId, starId), isNull(reports.resolvedAt)));
    if (star.status === 'visible' && (distinct?.n ?? 0) >= REPORTS_TO_HOLD) {
      await tx.update(stars).set({ status: 'held', holdReason: 'reports' }).where(eq(stars.id, starId));
    }
    return { ok: true } as const;
  });
}
