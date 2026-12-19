import type { SkyRenderer } from './renderer';

/**
 * `window.__strboard` for the browser tests: star positions in page
 * coordinates, so a test clicks the real canvas and asserts on state rather
 * than pixels. Only in development and test builds; production has none.
 */
export interface SkyTestHook {
  ready(): boolean;
  /** The stars a tap can reach: drawn, and inside the canvas. */
  stars(): { x: number; y: number; linkedId: number | null }[];
  shooting(): boolean;
}

declare global {
  interface Window {
    __strboard?: SkyTestHook;
  }
}

const enabled = import.meta.env.DEV || import.meta.env.VITE_TEST_HOOK === '1';

export function installSkyTestHook(sky: SkyRenderer, host: HTMLElement): () => void {
  if (!enabled) return () => undefined;
  window.__strboard = {
    ready: () => host.querySelector('canvas') !== null && sky.app.ticker.started,
    stars: () => {
      const rect = host.getBoundingClientRect();
      // Stars drift a little past the edges before they wrap; only one inside the canvas can be tapped.
      return sky
        .drawn()
        .filter((s) => s.x >= 0 && s.y >= 0 && s.x <= rect.width && s.y <= rect.height)
        .map((s) => ({ x: rect.left + s.x, y: rect.top + s.y, linkedId: s.linkedId }));
    },
    shooting: () => sky.shooting,
  };
  return () => {
    delete window.__strboard;
  };
}
