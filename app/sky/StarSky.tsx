import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { createRng } from '~/lib/rng';
import type { StarShape } from '~/theme/palette';
import { SkyModel } from './model';
import { SkyRenderer } from './renderer';
import { installSkyTestHook } from './test-hook';

export interface SkyPick {
  shape: StarShape;
  tint: number;
  /** Set when a constellation star was picked: the star it opens. */
  linkedId: number | null;
  at: { x: number; y: number };
}

export interface SkyHandle {
  showConstellation(origin: { x: number; y: number }, ids: readonly number[]): void;
  clearConstellation(): void;
  shootingStar(): void;
}

const STAR_COUNT = 26;

export function StarSky({ ref, seed, onPick }: { ref: Ref<SkyHandle>; seed: number; onPick: (pick: SkyPick) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const renderer = useRef<SkyRenderer | null>(null);
  const pickHandler = useRef(onPick);

  useEffect(() => {
    pickHandler.current = onPick;
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const model = new SkyModel(createRng(seed), el.clientWidth, el.clientHeight, STAR_COUNT, calm);
    const sky = new SkyRenderer(
      model,
      ({ index, star }) => {
        if (star.linkedId === null) model.pop(index);
        pickHandler.current({ shape: star.shape, tint: star.tint, linkedId: star.linkedId, at: { x: star.x, y: star.y } });
      },
      calm,
    );
    renderer.current = sky;
    void sky.init(el);
    const removeHook = installSkyTestHook(model, sky, el);
    return () => {
      removeHook();
      sky.destroy();
      renderer.current = null;
    };
  }, [seed]);

  useImperativeHandle(ref, () => ({
    showConstellation: (origin, ids) => renderer.current?.showConstellation(origin, ids),
    clearConstellation: () => renderer.current?.clearConstellation(),
    shootingStar: () => renderer.current?.shootingStar(),
  }));

  return <div ref={host} className="relative h-full w-full overflow-hidden" data-testid="sky" />;
}
