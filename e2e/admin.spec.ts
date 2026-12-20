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
