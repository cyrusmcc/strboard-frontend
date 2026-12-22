import { expect, resetSky, test } from './fixtures';

test.beforeEach(async () => {
  await resetSky();
});

test('the review page is behind the password', async ({ page }) => {
  await page.goto('/admin');
  await expect(page).toHaveURL(/\/admin\/login$/);
  await page.getByLabel('Password').fill('not it at all');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('alert')).toHaveText('That is not the password.');
});

test('a held star can be put back in the sky', async ({ page }) => {
  await page.goto('/admin/login');
  await page.getByLabel('Password').fill('e2e admin password');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const item = page.getByTestId('queue-item').filter({ hasText: 'held and must never be seen' });
  await expect(item).toBeVisible();
  await item.getByRole('button', { name: 'Keep in the sky' }).click();
  await expect(page.getByText('Nothing waiting. The sky is clean.')).toBeVisible();
  expect((await page.request.get('/api/stars/4')).status()).toBe(200);
});

// Coolify's proxy ends TLS and forwards plain HTTP, so the app sees an http
// request while the browser sends an https Origin. The live domain is allowed;
// any other origin is still refused.
test('a sign-in through the proxy reaches the app, and a foreign one does not', async ({ request }) => {
  const post = (origin: string) =>
    request.post('/admin/login', { headers: { origin }, form: { password: 'not it at all' }, maxRedirects: 0 });
  const live = await post('https://strboard.icdtea.com');
  expect(live.status()).toBe(401);
  const foreign = await post('https://evil.example');
  expect(foreign.status()).toBe(400);
});
