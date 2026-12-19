import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import satori from 'satori';
import { CARD_COLORS, hexCss, STAR_TINTS } from '~/theme/palette';

/**
 * The social card for a shared star (1200 by 630, what link previews expect),
 * drawn as the board draws it: the star in a bevelled window, in the board's own fonts. Rendered on request and cached by the
 * browser and the platforms.
 */

const WIDTH = 1200;
const HEIGHT = 630;
// Satori sizes a box by its content, padding added on top (Yoga's default), so
// the root is given the canvas less its padding or the bottom row falls off it.
const PAD = 48;
const MAX_CHARS = 200;

const C = Object.fromEntries(Object.entries(CARD_COLORS).map(([k, v]) => [k, hexCss(v)])) as Record<keyof typeof CARD_COLORS, string>;
const TINTS = STAR_TINTS.map((t) => hexCss(t.hex));
const BLUE = TINTS[2] ?? C.snow;
const CREAM = TINTS[0] ?? C.snow;
const DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

interface Fonts {
  display: Buffer;
  pixel: Buffer;
  term: Buffer;
  body: Buffer;
}

let fonts: Promise<Fonts> | undefined;

function loadFonts(): Promise<Fonts> {
  const resolve = createRequire(import.meta.url).resolve;
  fonts ??= Promise.all([
    readFile(join(process.cwd(), 'public', 'fonts', 'Newake.otf')),
    readFile(resolve('@fontsource/silkscreen/files/silkscreen-latin-400-normal.woff')),
    readFile(resolve('@fontsource/vt323/files/vt323-latin-400-normal.woff')),
    readFile(resolve('@fontsource/ubuntu/files/ubuntu-latin-400-normal.woff')),
  ]).then(([display, pixel, term, body]) => ({ display, pixel, term, body }));
  return fonts;
}

function clip(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > MAX_CHARS ? `${flat.slice(0, MAX_CHARS - 1).trimEnd()}...` : flat;
}

function Star({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <path d="M50 0 C54 38 62 46 100 50 C62 54 54 62 50 100 C46 62 38 54 0 50 C38 46 46 38 50 0Z" fill={color} />
    </svg>
  );
}

type CardStar = { id: number; content: string; createdAt: string; fromCreator: boolean } | null;

export async function renderCard(star: CardStar): Promise<Buffer> {
  const { display, pixel, term, body } = await loadFonts();
  const tint = TINTS[star ? star.id % TINTS.length : 1] ?? C.snow;
  const svg = await satori(
    <div
      style={{
        width: WIDTH - 2 * PAD,
        height: HEIGHT - 2 * PAD,
        padding: PAD,
        display: 'flex',
        flexDirection: 'column',
        gap: 28,
        backgroundColor: C.void,
        color: C.snow,
        fontFamily: 'Body',
      }}
    >
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: C.panel,
          borderTop: `3px solid ${C.frameLight}`,
          borderLeft: `3px solid ${C.frameLight}`,
          borderRight: `3px solid ${C.frameDark}`,
          borderBottom: `3px solid ${C.frameDark}`,
        }}
      >
        <div style={{ display: 'flex', backgroundColor: BLUE, color: C.void, fontFamily: 'Pixel', fontSize: 20, padding: '8px 14px' }}>
          {star ? `star_${String(star.id)}.txt` : 'readme.txt'}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18, padding: '28px 36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <Star color={tint} size={52} />
            <div style={{ fontFamily: 'Term', fontSize: 64, lineHeight: 1 }}>{star ? `Star #${String(star.id)}` : 'A sky full of thoughts'}</div>
          </div>
          {star && (
            <div style={{ fontFamily: 'Term', fontSize: 30, color: C.haze }}>
              {`signed: ${star.fromCreator ? 'the creator' : 'a traveler'} . ${DATE.format(new Date(star.createdAt)).toLowerCase()}`}
            </div>
          )}
          <div style={{ display: 'flex', fontSize: 36, lineHeight: 1.4, maxWidth: 1000 }}>
            {star ? clip(star.content) : 'Click a star to read an anonymous message from a real person, or send one of your own.'}
          </div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'Display', fontSize: 60, lineHeight: 1, color: CREAM, textShadow: `4px 4px 0 ${BLUE}` }}>Strboard</div>
        <div style={{ display: 'flex', gap: 16 }}>
          {TINTS.slice(1).map((c) => (
            <Star key={c} color={c} size={28} />
          ))}
        </div>
      </div>
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: 'Display', data: display, weight: 400, style: 'normal' },
        { name: 'Pixel', data: pixel, weight: 400, style: 'normal' },
        { name: 'Term', data: term, weight: 400, style: 'normal' },
        { name: 'Body', data: body, weight: 400, style: 'normal' },
      ],
    },
  );
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
}
