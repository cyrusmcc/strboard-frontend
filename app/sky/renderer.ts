import { Application, Assets, Container, Graphics, Sprite, Texture, TilingSprite } from 'pixi.js';
import { STAR_SHAPES, STAR_TINTS, shapeUrl, type StarShape } from '~/theme/palette';
import type { SkyModel, SkyStar } from './model';

/**
 * Draws a SkyModel with PixiJS. Owns every Pixi object it makes and destroys
 * them in `destroy`, so a remount (or React's dev double-mount) leaves nothing
 * behind. The 2022 board re-added every sprite to the stage each frame and
 * never destroyed its app.
 */

export interface PickEvent {
  index: number;
  star: SkyStar;
  screen: { x: number; y: number };
}

// Small art is hard to hit with a finger: every star takes taps in at least
// this radius, in screen pixels.
const MIN_HIT_RADIUS = 22;
const FADE_IN_SECONDS = 1.2;
const SHOOT_SECONDS = 1.4;
// Constellation lines are dotted like a hand-drawn star map; Pixi has no dash, so each line is cut into strokes.
const DASH = 3;
const GAP = 4;

export class SkyRenderer {
  readonly app = new Application();
  readonly #layer = new Container();
  readonly #lines = new Graphics();
  readonly #sprites: Sprite[] = [];
  readonly #drawnLinks: (number | null)[] = [];
  #textures = new Map<StarShape, Texture>();
  #backdrop: TilingSprite | null = null;
  #shooting: { sprite: Sprite; t: number } | null = null;
  #linkOrigin: { x: number; y: number } | null = null;
  #time = 0;
  #ready = false;
  #destroyed = false;

  constructor(
    private readonly model: SkyModel,
    private readonly onPick: (event: PickEvent) => void,
    private readonly calm: boolean,
  ) {}

  async init(host: HTMLElement): Promise<void> {
    await this.app.init({
      background: 0x000000,
      antialias: true,
      resizeTo: host,
      autoDensity: true,
      resolution: Math.min(window.devicePixelRatio, 2),
      preference: ['webgl', 'canvas'],
    });
    this.#ready = true;
    if (this.#destroyed) {
      this.#teardown();
      return;
    }
    const urls = [...STAR_SHAPES.map(shapeUrl), '/stars/starpattern.png', '/stars/shootstar.png'];
    const loaded = await Assets.load<Texture>(urls);
    // destroy() already tore the app down if it ran during the load.
    if (!this.#alive()) return;
    this.#textures = new Map(STAR_SHAPES.map((s) => [s, loaded[shapeUrl(s)] ?? Texture.WHITE]));

    host.appendChild(this.app.canvas);
    this.app.canvas.setAttribute('aria-hidden', 'true');

    const pattern = loaded['/stars/starpattern.png'];
    if (pattern) {
      this.#backdrop = new TilingSprite({ texture: pattern, width: this.app.screen.width, height: this.app.screen.height });
      this.#backdrop.tileScale.set(0.25);
      this.#backdrop.alpha = 0.1;
      this.app.stage.addChild(this.#backdrop);
    }
    const shoot = loaded['/stars/shootstar.png'];
    if (shoot) {
      const sprite = new Sprite(shoot);
      sprite.anchor.set(0.5);
      sprite.scale.set(0.09);
      sprite.visible = false;
      this.#shooting = { sprite, t: SHOOT_SECONDS };
    }

    // A constellation star drawn under a drifting one would lose its taps to it: linked stars sit on top.
    this.#layer.sortableChildren = true;
    this.app.stage.addChild(this.#lines, this.#layer);
    if (this.#shooting) this.app.stage.addChild(this.#shooting.sprite);
    this.model.resize(this.app.screen.width, this.app.screen.height);
    this.app.renderer.on('resize', this.#onResize);
    this.app.ticker.add(this.#tick);
  }

  readonly #onResize = (width: number, height: number) => {
    this.model.resize(width, height);
    if (this.#backdrop) {
      this.#backdrop.width = width;
      this.#backdrop.height = height;
    }
  };

  readonly #tick = () => {
    const dt = Math.min(this.app.ticker.deltaMS / 1000, 0.1);
    this.#time += dt;
    this.model.step(dt);
    this.#sync();
    this.#drawLines();
    this.#animateShooting(dt);
    if (this.#backdrop && !this.calm) this.#backdrop.tilePosition.x -= dt * 1.5;
  };

  #sync(): void {
    const stars = this.model.stars;
    while (this.#sprites.length < stars.length) this.#sprites.push(this.#makeSprite(this.#sprites.length));
    while (this.#sprites.length > stars.length) this.#sprites.pop()?.destroy();
    this.#drawnLinks.length = stars.length;
    stars.forEach((star, i) => {
      const sprite = this.#sprites[i];
      if (!sprite) return;
      sprite.texture = this.#textures.get(star.shape) ?? Texture.WHITE;
      sprite.tint = STAR_TINTS[star.tint]?.hex ?? 0xffffff;
      sprite.position.set(star.x, star.y);
      const pulse = this.calm ? 1 : 1 + Math.sin(this.#time * 1.6 + star.twinkle) * 0.06;
      sprite.scale.set(star.scale * pulse * (star.linkedId !== null ? 0.8 : 1));
      sprite.alpha = Math.min(star.age / FADE_IN_SECONDS, 1);
      sprite.zIndex = star.linkedId !== null ? 1 : 0;
      this.#drawnLinks[i] = star.linkedId;
    });
  }

  #makeSprite(index: number): Sprite {
    const sprite = new Sprite(Texture.WHITE);
    sprite.anchor.set(0.5);
    sprite.eventMode = 'static';
    sprite.cursor = 'pointer';
    // Local coordinates are in texture pixels, so the screen radius is divided
    // by the star's scale.
    sprite.hitArea = {
      contains: (x: number, y: number) => {
        const scale = Math.max(this.model.stars[index]?.scale ?? 1, 0.01);
        const radius = Math.max(MIN_HIT_RADIUS / scale, sprite.texture.width / 2);
        return x * x + y * y <= radius * radius;
      },
    };
    sprite.on('pointertap', () => {
      const star = this.model.stars[index];
      if (star) this.onPick({ index, star, screen: { x: star.x, y: star.y } });
    });
    this.#layer.addChild(sprite);
    return sprite;
  }

  #drawLines(): void {
    this.#lines.clear();
    const origin = this.#linkOrigin;
    if (!origin) return;
    for (const star of this.model.stars) {
      if (star.linkedId === null) continue;
      this.#dash(origin.x, origin.y, star.x, star.y);
    }
    this.#lines.stroke({ width: 1, color: STAR_TINTS[0].hex, alpha: 0.5 });
  }

  #dash(x0: number, y0: number, x1: number, y1: number): void {
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (length === 0) return;
    const ux = (x1 - x0) / length;
    const uy = (y1 - y0) / length;
    for (let d = 0; d < length; d += DASH + GAP) {
      const end = Math.min(d + DASH, length);
      this.#lines.moveTo(x0 + ux * d, y0 + uy * d).lineTo(x0 + ux * end, y0 + uy * end);
    }
  }

  #animateShooting(dt: number): void {
    const shot = this.#shooting;
    if (!shot || shot.t >= SHOOT_SECONDS) return;
    shot.t += dt;
    const p = Math.min(shot.t / SHOOT_SECONDS, 1);
    const { width, height } = this.app.screen;
    shot.sprite.position.set(-60 + (width + 120) * p, height * (0.15 + 0.35 * p));
    shot.sprite.alpha = Math.sin(p * Math.PI);
    shot.sprite.visible = p < 1;
  }

  showConstellation(origin: { x: number; y: number }, ids: readonly number[]): void {
    this.model.link(origin, ids);
    this.#linkOrigin = ids.length > 0 ? origin : null;
  }

  clearConstellation(): void {
    this.model.unlink();
    this.#linkOrigin = null;
  }

  /** A shooting star crosses the sky: someone, somewhere, just sent a star. */
  shootingStar(): void {
    if (!this.#shooting || this.calm) return;
    this.#shooting.t = 0;
    this.#shooting.sprite.visible = true;
    this.#shooting.sprite.rotation = 0.35;
  }

  /**
   * The stars as last drawn, in canvas pixels. A star the model has just
   * added is not clickable until a frame has placed its sprite, so this, not
   * the model, says where a tap lands.
   */
  drawn(): { x: number; y: number; linkedId: number | null }[] {
    return this.#sprites.map((sprite, i) => ({ x: sprite.x, y: sprite.y, linkedId: this.#drawnLinks[i] ?? null }));
  }

  get shooting(): boolean {
    return this.#shooting !== null && this.#shooting.t < SHOOT_SECONDS;
  }

  #alive(): boolean {
    return !this.#destroyed;
  }

  /** Safe at any point, including while `init` is still awaiting. */
  destroy(): void {
    if (this.#destroyed) return;
    this.#destroyed = true;
    if (this.#ready) this.#teardown();
  }

  #teardown(): void {
    this.app.ticker.remove(this.#tick);
    this.app.renderer.off('resize', this.#onResize);
    this.app.destroy({ removeView: true }, { children: true });
  }
}
