import { expect, resetSky, test } from './fixtures';

test('a shared star has a social card', async ({ request }) => {
  await resetSky();
  const card = await request.get('/card/2');
  expect(card.status()).toBe(200);
  expect(card.headers()['content-type']).toBe('image/png');
  expect((await card.body()).subarray(1, 4).toString()).toBe('PNG');
  expect((await request.get('/card/4')).status()).toBe(404);
});
