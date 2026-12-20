import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CARD_COLORS, hexCss, STAR_TINTS } from './palette';

const theme = readFileSync(join(import.meta.dirname, 'theme.css'), 'utf8');

function token(name: string): string | undefined {
  return new RegExp(`--color-${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(theme)?.[1]?.toLowerCase();
}

const kebab = (name: string) => name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe('palette mirror', () => {
  it('gives the sky the same star colours as theme.css', () => {
    for (const tint of STAR_TINTS) expect(hexCss(tint.hex)).toBe(token(`star-${tint.name}`));
  });

  it('gives the share card the same chrome colours as theme.css', () => {
    for (const [name, value] of Object.entries(CARD_COLORS)) expect(hexCss(value)).toBe(token(kebab(name)));
  });
});
