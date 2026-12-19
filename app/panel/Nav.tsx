import { TintedStar } from './icons';

export function Nav({ composing, onHome, onCompose }: { composing: boolean; onHome: () => void; onCompose: () => void }) {
  return (
    <nav className="flex items-center justify-between gap-4 border-b border-ink px-4 py-3">
      <button type="button" onClick={onHome} title="Home" className="font-display text-3xl tracking-wide text-snow">
        Strboard
      </button>
      <button
        type="button"
        onClick={onCompose}
        aria-pressed={composing}
        className="group flex items-center gap-2 rounded-card bg-snow px-3 py-2 font-techna text-sm tracking-wider text-void transition-colors hover:bg-star-cream"
      >
        <span className="transition-transform duration-200 group-hover:rotate-90">
          <TintedStar shape="4ptstar" tint={0} className="size-4" fill="var(--color-void)" />
        </span>
        New Star
      </button>
    </nav>
  );
}
