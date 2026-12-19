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

export type TintIndex = number;

export function tintCss(index: TintIndex): string {
  return STAR_TINTS[index % STAR_TINTS.length]?.css ?? STAR_TINTS[0].css;
}

export const STAR_SHAPES = ['4ptstar', '8ptstar', 'comet', 'hllwstar'] as const;
export type StarShape = (typeof STAR_SHAPES)[number];

export function shapeUrl(shape: StarShape): string {
  return `/stars/${shape}.png`;
}
