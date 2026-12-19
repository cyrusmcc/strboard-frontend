import { randomInt } from 'node:crypto';

/** A fresh sky each visit; `?seed=` pins one so a browser test can replay it. */
export function skySeed(param: string | null): number {
  return param !== null && /^\d{1,9}$/.test(param) ? Number(param) : randomInt(1, 2 ** 31 - 1);
}
