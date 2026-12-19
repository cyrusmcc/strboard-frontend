import { TintedStar } from './icons';

export function Nav({
  composing,
  onHome,
  onCompose,
  onRandom,
}: {
  composing: boolean;
  onHome: () => void;
  onCompose: () => void;
  onRandom: () => void;
}) {
  return (
    <nav className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex items-end gap-3">
        <button
          type="button"
          onClick={onHome}
          title="Home"
          className="font-display text-4xl leading-none text-star-cream [text-shadow:3px_3px_0_var(--color-star-blue)] md:text-5xl"
        >
          Strboard
        </button>
        <span aria-hidden="true" className="mb-1.5 hidden -rotate-6 bg-star-gold px-1.5 py-0.5 font-pixel text-[10px] text-void sm:inline">
          est. 2022
        </span>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={onRandom} className="bevel px-3 py-2 text-xs">
          Catch a star
        </button>
        <button type="button" onClick={onCompose} aria-pressed={composing} className="bevel flex items-center gap-2 bg-snow px-3 py-2 text-xs">
          <TintedStar shape="4ptstar" tint={0} className="size-3.5" fill="var(--color-void)" />
          New Star
        </button>
      </div>
    </nav>
  );
}
