// The seven star tints from theme.css, as numbers for PixiJS and as CSS
// colours for the panel. Index order is the 2022 palette order: the reading
// panel and the sky refer to a star's colour by this index.
export const STAR_TINTS = [
  { name: 'cream', hex: 0xfdf5ef, css: 'var(--color-star-cream)' },
  { name: 'teal', hex: 0x83cdc5, css: 'var(--color-star-teal)' },
  { name: 'blue', hex: 0x47a3c6, css: 'var(--color-star-blue)' },
  { name: 'green', hex: 0x17c778, css: 'var(--color-star-green)' },
  { name: 'pink', hex: 0xff91bd, css: 'var(--color-star-pink)' },
  { name: 'gold', hex: 0xf8b948, css: 'var(--color-star-gold)' },
  { name: 'red', hex: 0xfd5621, css: 'var(--color-star-red)' },
] as const;

/** The window chrome and text colours the share card draws with, which cannot read theme.css. */
export const CARD_COLORS = {
  void: 0x000000,
  panel: 0x0d0f14,
  frameLight: 0x9aa0a6,
  frameDark: 0x2b2f33,
  haze: 0xadb5bd,
  snow: 0xf8f9fa,
} as const;

export function hexCss(value: number): string {
  return `#${value.toString(16).padStart(6, '0')}`;
}

export type TintIndex = number;

export function tintCss(index: TintIndex): string {
  return STAR_TINTS[index % STAR_TINTS.length]?.css ?? STAR_TINTS[0].css;
}

export const STAR_SHAPES = ['4ptstar', '8ptstar', 'comet', 'hllwstar'] as const;
export type StarShape = (typeof STAR_SHAPES)[number];

export function shapeUrl(shape: StarShape): string {
  return `/stars/${shape}.png`;
}
