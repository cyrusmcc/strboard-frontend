import { expect, openSky, resetSky, test } from './fixtures';

// Both skies open in the test's own context, which closes with the test, so no sky outlives it to be counted by the next.
test('a star sent in one sky shows up in another', async ({ context }) => {
  await resetSky();
  const watcher = await context.newPage();
  const sender = await context.newPage();
  await openSky(watcher);
  await openSky(sender);
  await expect(watcher.getByTestId('star-count')).toHaveText('3 stars');
  await expect(watcher.getByTestId('ticker')).toContainText('2 travelers are stargazing right now');
  await sender.getByRole('button', { name: 'New Star' }).click();
  await sender.getByRole('textbox').fill('hello to whoever is watching');
  await sender.getByRole('button', { name: 'Send' }).click();
  await expect(watcher.getByTestId('star-count')).toHaveText('4 stars');
  await expect(watcher.getByTestId('ticker')).toContainText('someone, somewhere, just sent a star');
  await expect.poll(() => watcher.evaluate(() => window.__strboard?.shooting())).toBe(true);
});
