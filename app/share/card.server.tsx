import { Resvg } from '@resvg/resvg-js';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import satori from 'satori';
import { STAR_TINTS } from '~/theme/palette';

/**
 * The social card for a shared star (1200 by 630, what link previews expect):
 * the star's number and the start of its text on the black sky, in the board's
 * own fonts. Rendered on request and cached by the browser and the platforms.
 */

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_CHARS = 220;

// Satori lays out with inline styles and cannot read theme.css variables.
const VOID = 'black';
const SNOW = 'white';
const TINTS = STAR_TINTS.map((t) => `#${t.hex.toString(16).padStart(6, '0')}`);
const MIST = TINTS[0] ?? SNOW;

let fonts: Promise<{ display: Buffer; techna: Buffer }> | undefined;

function loadFonts() {
  const dir = join(process.cwd(), 'public', 'fonts');
  fonts ??= Promise.all([readFile(join(dir, 'Newake.otf')), readFile(join(dir, 'TechnaSans-Regular.otf'))]).then(
    ([display, techna]) => ({ display, techna }),
  );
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

export async function renderCard(star: { id: number; content: string } | null): Promise<Buffer> {
  const { display, techna } = await loadFonts();
  const tint = TINTS[star ? star.id % TINTS.length : 1] ?? SNOW;
  const svg = await satori(
    <div style={{ width: WIDTH, height: HEIGHT, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 64, background: VOID, color: SNOW, fontFamily: 'Techna' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <Star color={tint} size={56} />
        <div style={{ fontSize: 48 }}>{star ? `Star #${String(star.id)}` : 'A sky full of thoughts'}</div>
      </div>
      <div style={{ display: 'flex', fontSize: 40, lineHeight: 1.35, color: MIST, maxWidth: 1000 }}>
        {star ? clip(star.content) : 'Click a star to read an anonymous message from a real person, or send one of your own.'}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontFamily: 'Display', fontSize: 56 }}>Strboard</div>
        <div style={{ display: 'flex', gap: 18 }}>
          {TINTS.slice(1).map((c) => (
            <Star key={c} color={c} size={26} />
          ))}
        </div>
      </div>
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      fonts: [
        { name: 'Techna', data: techna, weight: 400, style: 'normal' },
        { name: 'Display', data: display, weight: 400, style: 'normal' },
      ],
    },
  );
  return new Resvg(svg, { fitTo: { mode: 'width', value: WIDTH } }).render().asPng();
}
