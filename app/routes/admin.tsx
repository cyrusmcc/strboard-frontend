import { data, Form, useNavigation } from 'react-router';
import { decide, reviewQueue } from '~/admin/moderation.server';
import { requireAdmin } from '~/admin/session.server';
import { servicesContext } from '~/server/services.server';
import type { Route } from './+types/admin';

export const meta: Route.MetaFunction = () => [{ title: 'Strboard inspectors' }, { name: 'robots', content: 'noindex' }];

export async function loader({ context, request }: Route.LoaderArgs) {
  const services = context.get(servicesContext);
  await requireAdmin(services, request);
  return { queue: await reviewQueue(services.db) };
}

export async function action({ context, request }: Route.ActionArgs) {
  const services = context.get(servicesContext);
  await requireAdmin(services, request);
  const form = await request.formData();
  const id = Number(form.get('id'));
  const decision = form.get('decision');
  if (!Number.isSafeInteger(id) || (decision !== 'approve' && decision !== 'remove')) {
    return data({ error: 'Unknown decision' }, { status: 400 });
  }
  await decide(services.db, id, decision, new Date());
  return { error: null };
}

export default function Admin({ loaderData }: Route.ComponentProps) {
  const busy = useNavigation().state !== 'idle';
  const { queue } = loaderData;
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-6 font-techna">
      <header className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Star inspectors</h1>
        <Form method="post" action="/admin/logout">
          <button type="submit" className="text-sm text-star-blue hover:text-snow">
            Sign out
          </button>
        </Form>
      </header>
      {queue.length === 0 && <p className="text-haze">Nothing waiting. The sky is clean.</p>}
      <ul className="flex flex-col gap-4">
        {queue.map((item) => (
          <li key={item.id} className="flex flex-col gap-2 rounded-bubble border border-ink p-4" data-testid="queue-item">
            <div className="flex items-center justify-between text-sm text-haze">
              <span>
                Star #{item.id} · {item.status === 'held' ? `held (${item.holdReason ?? 'review'})` : 'visible, reported'}
              </span>
              <time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString('en-US')}</time>
            </div>
            <p className="whitespace-pre-line break-words font-body text-mist">{item.content}</p>
            {item.openReports.length > 0 && (
              <ul className="list-disc pl-5 text-sm text-star-gold">
                {item.openReports.map((reason, i) => (
                  <li key={`${String(item.id)}-${String(i)}`}>{reason}</li>
                ))}
              </ul>
            )}
            <Form method="post" className="flex gap-3">
              <input type="hidden" name="id" value={item.id} />
              <button type="submit" name="decision" value="approve" disabled={busy} className="rounded-card bg-star-green px-3 py-1 text-sm text-void disabled:opacity-60">
                Keep in the sky
              </button>
              <button type="submit" name="decision" value="remove" disabled={busy} className="rounded-card bg-star-red px-3 py-1 text-sm text-void disabled:opacity-60">
                Take it down
              </button>
            </Form>
          </li>
        ))}
      </ul>
    </main>
  );
}
