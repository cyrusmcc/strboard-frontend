import type { Rng } from '~/lib/rng';
import { STAR_SHAPES, STAR_TINTS, type StarShape } from '~/theme/palette';

/**
 * The sky as data: where every star is and where it is heading. No PixiJS
 * here, so the drift, wrap and pop rules run in Node tests; the renderer only
 * copies these numbers onto sprites.
 *
 * Movement is the 2022 feel: a slow drift (2 to 4 px a second) whose heading
 * wanders, wrapping at the edges once a star is fully off screen.
 */

export interface SkyStar {
  x: number;
  y: number;
  heading: number;
  speed: number;
  turning: number;
  scale: number;
  shape: StarShape;
  tint: number;
  twinkle: number;
  /** Seconds since the star appeared; the renderer fades it in. */
  age: number;
  /** Set on constellation stars: the star number they open. */
  linkedId: number | null;
}

export const EDGE_PADDING = 20;
export const LINK_RADIUS = 90;

// Bigger art (8-point, comet) is drawn smaller so every shape reads the same size.
const SCALE: Record<StarShape, readonly [number, number]> = {
  '4ptstar': [0.12, 0.22],
  hllwstar: [0.12, 0.22],
  '8ptstar': [0.05, 0.11],
  comet: [0.05, 0.11],
};

export class SkyModel {
  readonly stars: SkyStar[] = [];
  width: number;
  height: number;

  constructor(
    private readonly rng: Rng,
    width: number,
    height: number,
    count: number,
    private readonly calm: boolean,
  ) {
    this.width = width;
    this.height = height;
    for (let i = 0; i < count; i++) this.stars.push(this.#spawn(null, null, 1));
  }

  #spawn(at: { x: number; y: number } | null, linkedId: number | null, age: number): SkyStar {
    const shape = STAR_SHAPES[this.rng.int(STAR_SHAPES.length)] ?? '4ptstar';
    const [lo, hi] = SCALE[shape];
    const x = this.rng.range(0, this.width);
    const y = this.rng.range(0, this.height);
    const star: SkyStar = {
      x: at?.x ?? x,
      y: at?.y ?? y,
      heading: this.rng.range(0, Math.PI * 2),
      speed: this.rng.range(2.4, 4.8) * (this.calm ? 0.3 : 1),
      turning: this.rng.range(0, 0.3),
      scale: this.rng.range(lo, hi),
      shape,
      tint: this.rng.int(STAR_TINTS.length),
      twinkle: this.rng.range(0, Math.PI * 2),
      age,
      linkedId,
    };
    return star;
  }

  step(dt: number): void {
    const w = this.width + EDGE_PADDING * 2;
    const h = this.height + EDGE_PADDING * 2;
    for (const star of this.stars) {
      // One draw per star per step whatever happens after, so the stream stays
      // aligned and a seeded sky replays identically.
      const wander = this.rng.range(-1, 1);
      star.age += dt;
      if (star.linkedId !== null) continue;
      star.heading += wander * star.turning * dt;
      star.x += Math.sin(star.heading) * star.speed * dt;
      star.y += Math.cos(star.heading) * star.speed * dt;
      if (star.x < -EDGE_PADDING) star.x += w;
      else if (star.x > this.width + EDGE_PADDING) star.x -= w;
      if (star.y < -EDGE_PADDING) star.y += h;
      else if (star.y > this.height + EDGE_PADDING) star.y -= h;
    }
  }

  resize(width: number, height: number): void {
    const sx = this.width > 0 ? width / this.width : 1;
    const sy = this.height > 0 ? height / this.height : 1;
    for (const star of this.stars) {
      star.x *= sx;
      star.y *= sy;
    }
    this.width = width;
    this.height = height;
  }

  /** Takes a drifting star out of the sky and a fresh one fades in elsewhere. */
  pop(index: number): SkyStar | null {
    const star = this.stars[index];
    if (star?.linkedId !== null) return null;
    this.stars[index] = this.#spawn(null, null, 0);
    return star;
  }

  /**
   * A constellation: the stars a message is connected to (its parent and its
   * replies), set in a ring around where it was opened. They hold still so
   * they can be clicked.
   */
  link(origin: { x: number; y: number }, ids: readonly number[]): void {
    this.unlink();
    const turn = (Math.PI * 2) / Math.max(ids.length, 1);
    const start = this.rng.range(0, Math.PI * 2);
    ids.forEach((id, i) => {
      const angle = start + turn * i;
      const at = {
        x: clamp(origin.x + Math.cos(angle) * LINK_RADIUS, EDGE_PADDING, this.width - EDGE_PADDING),
        y: clamp(origin.y + Math.sin(angle) * LINK_RADIUS, EDGE_PADDING, this.height - EDGE_PADDING),
      };
      this.stars.push(this.#spawn(at, id, 0));
    });
  }

  unlink(): void {
    for (let i = this.stars.length - 1; i >= 0; i--) {
      if (this.stars[i]?.linkedId !== null) this.stars.splice(i, 1);
    }
  }
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(Math.max(v, lo), Math.max(lo, hi));
}
