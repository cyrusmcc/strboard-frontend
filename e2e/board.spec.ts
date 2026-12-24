import { clickStar, expect, SEED, skyTest as test } from './fixtures';

const visibleTexts: string[] = SEED.filter((s) => s.status === 'visible').map((s) => s.content);
const held = SEED.find((s) => s.status === 'held')?.content ?? '';

test('clicking a star opens a message and gives it a link', async ({ page }) => {
  await clickStar(page, 0);
  const text = page.getByTestId('star-text');
  await expect(text).toBeVisible();
  expect(visibleTexts).toContain(await text.innerText());
  await expect(page).toHaveURL(/\/star\/\d+$/);
});

test('a held star never reaches the sky', async ({ page }) => {
  const seen = new Set<string>();
  for (let i = 0; i < 8; i++) {
    await clickStar(page, i % 5);
    const text = page.getByTestId('star-text');
    await expect(text).toBeVisible();
    seen.add(await text.innerText());
  }
  expect(seen.has(held)).toBe(false);
  expect([...seen].every((t) => visibleTexts.includes(t))).toBe(true);
});

test('replies form a constellation that can be followed', async ({ page }) => {
  await page.goto('/star/2?seed=1234');
  await expect(page.getByText('In reply to Star #1')).toBeVisible();
  await page.getByText('In reply to Star #1').click();
  await expect(page.getByTestId('star-text')).toHaveText(SEED[0].content);
  await expect(page.getByText('2 stars answered this one')).toBeVisible();
  await page.waitForFunction(() => (window.__strboard?.stars() ?? []).filter((s) => s.linkedId !== null).length === 2);
  await clickStar(page, 0, true);
  await expect(page.getByText('In reply to Star #1')).toBeVisible();
  expect([SEED[1].content, SEED[2].content]).toContain(await page.getByTestId('star-text').innerText());
});

test('sending a star lights up the sky and the count', async ({ page }) => {
  await expect(page.getByTestId('star-count')).toHaveText('3 stars');
  await page.getByRole('button', { name: 'New Star' }).click();
  await page.getByRole('textbox').fill('Greetings from a brand new star in 2027');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('status')).toHaveText("Hey, looks like we've got a new star floating around out there!");
  await expect(page.getByTestId('star-count')).toHaveText('4 stars');
  await expect.poll(() => page.evaluate(() => window.__strboard?.shooting())).toBe(true);
});

test('a star that trips the screen looks sent but stays out of the sky', async ({ page }) => {
  await page.getByRole('button', { name: 'New Star' }).click();
  await page.getByRole('textbox').fill('well heck, this is a held star');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('status')).toContainText('new star floating around');
  const res = await page.request.get('/api/stars/random');
  const body = (await res.json()) as { total: number; stars: { content: string }[] };
  expect(body.total).toBe(3);
});

test('a star needs eight characters', async ({ page }) => {
  await page.getByRole('button', { name: 'New Star' }).click();
  await page.getByRole('textbox').fill('tiny');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('alert')).toHaveText('A star needs at least 8 characters.');
});

test('replying to a star', async ({ page }) => {
  await page.goto('/star/3?seed=1234');
  await page.getByRole('button', { name: 'Reply to this star' }).click();
  await page.getByRole('textbox', { name: 'Your reply to Star #3' }).fill('Lisbon is on my list now');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByRole('status')).toContainText('new star floating around');
  const reply = (await (await page.request.get('/api/stars/5')).json()) as { replyTo: { id: number } | null };
  expect(reply.replyTo?.id).toBe(3);
});

test('reporting a star sends the inspectors', async ({ page }) => {
  await clickStar(page, 0);
  await page.getByRole('button', { name: 'Report' }).click();
  await page.getByRole('textbox', { name: 'What is wrong with this star' }).fill('it has my full name in it');
  await page.getByRole('button', { name: 'Send report' }).click();
  await expect(page.getByRole('status')).toHaveText("We've got star inspectors on the case!");
  await expect(page.getByRole('button', { name: 'Report' })).toBeHidden();
});

test('a shared link opens its star, and a held one is out of reach', async ({ page }) => {
  await page.goto('/star/3');
  await expect(page.getByTestId('star-text')).toHaveText(SEED[2].content);
  await expect(page).toHaveTitle('Star #3 on Strboard');
  const missing = await page.goto('/star/4');
  expect(missing?.status()).toBe(404);
  await expect(page.getByText('That star has drifted out of reach')).toBeVisible();
});

test('the wordmark goes home, and More Info', async ({ page }) => {
  await clickStar(page, 0);
  await page.getByRole('button', { name: 'More Info' }).click();
  await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();
  await expect(page.getByText('Your IP address itself is never stored.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'findahelpline.com' })).toHaveAttribute('href', 'https://findahelpline.com');
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByText('Hey now space cowboy')).toBeVisible();
  await clickStar(page, 0);
  await expect(page.getByTestId('star-text')).toBeVisible();
  await page.getByRole('button', { name: 'Strboard', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
});

test('catch a random star without the canvas', async ({ page }) => {
  await page.getByRole('button', { name: 'Catch a star' }).click();
  await expect(page.getByTestId('star-text')).toBeVisible();
});
