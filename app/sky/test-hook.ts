import type { SkyModel } from './model';
import type { SkyRenderer } from './renderer';

/**
 * `window.__strboard` for the browser tests: star positions in page
 * coordinates, so a test clicks the real canvas and asserts on state rather
 * than pixels. Only in development and test builds; production has none.
 */
export interface SkyTestHook {
  ready(): boolean;
  stars(): { x: number; y: number; linkedId: number | null }[];
  shooting(): boolean;
}

declare global {
  interface Window {
    __strboard?: SkyTestHook;
  }
}

const enabled = import.meta.env.DEV || import.meta.env.VITE_TEST_HOOK === '1';

export function installSkyTestHook(model: SkyModel, sky: SkyRenderer, host: HTMLElement): () => void {
  if (!enabled) return () => undefined;
  window.__strboard = {
    ready: () => host.querySelector('canvas') !== null && sky.app.ticker.started,
    stars: () => {
      const rect = host.getBoundingClientRect();
      return model.stars.map((s) => ({ x: rect.left + s.x, y: rect.top + s.y, linkedId: s.linkedId }));
    },
    shooting: () => sky.shooting,
  };
  return () => {
    delete window.__strboard;
  };
}
