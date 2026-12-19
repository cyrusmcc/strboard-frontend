import { data } from 'react-router';
import { Board } from '~/panel/Board';
import { skySeed } from '~/server/seed.server';
import { servicesContext } from '~/server/services.server';
import { findStar, randomStars } from '~/stars/queries.server';
import { RANDOM_BATCH } from '~/stars/rules';
import type { Route } from './+types/home';

const DESCRIPTION = 'A sky full of anonymous thoughts from real people. Click a star to read one, or send your own.';

export async function loader({ context, params, request }: Route.LoaderArgs) {
  const { db, env } = context.get(servicesContext);
  const id = params.id === undefined ? null : Number(params.id);
  const opened = id !== null && Number.isSafeInteger(id) && id > 0 ? await findStar(db, id) : null;
  const batch = await randomStars(db, RANDOM_BATCH);
  return data(
    {
      initialStars: batch.stars.filter((s) => s.id !== opened?.id),
      total: batch.total,
      opened,
      missing: id !== null && !opened,
      seed: skySeed(new URL(request.url).searchParams.get('seed')),
      origin: env.PUBLIC_ORIGIN,
    },
    { status: id !== null && !opened ? 404 : 200 },
  );
}

export function meta({ loaderData }: Route.MetaArgs) {
  const star = loaderData.opened;
  const title = star ? `Star #${String(star.id)} on Strboard` : 'Strboard';
  const description = star ? star.content.slice(0, 180) : DESCRIPTION;
  const image = `${loaderData.origin}/card/${star ? String(star.id) : 'sky'}`;
  const url = `${loaderData.origin}${star ? `/star/${String(star.id)}` : '/'}`;
  return [
    { title },
    { name: 'description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: url },
    { property: 'og:image', content: image },
    { property: 'og:image:width', content: '1200' },
    { property: 'og:image:height', content: '630' },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:site', content: '@icdteas' },
  ];
}

export default function Home({ loaderData }: Route.ComponentProps) {
  return (
    <Board
      initialStars={loaderData.initialStars}
      total={loaderData.total}
      opened={loaderData.opened}
      missing={loaderData.missing}
      seed={loaderData.seed}
    />
  );
}
