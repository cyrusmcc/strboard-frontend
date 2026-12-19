import { expect, openSky, resetSky, test } from './fixtures';

test('a star sent in one sky shows up in another', async ({ browser }) => {
  await resetSky();
  const watcher = await browser.newPage();
  const sender = await browser.newPage();
  await openSky(watcher);
  await openSky(sender);
  await expect(watcher.getByTestId('star-count')).toHaveText('3 stars');
  await sender.getByRole('button', { name: 'New Star' }).click();
  await sender.getByRole('textbox').fill('hello to whoever is watching');
  await sender.getByRole('button', { name: 'Send' }).click();
  await expect(watcher.getByTestId('star-count')).toHaveText('4 stars');
  await expect.poll(() => watcher.evaluate(() => window.__strboard?.shooting())).toBe(true);
});
