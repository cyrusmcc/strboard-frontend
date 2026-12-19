const DIGITS = 6;

/** The star count on a green LCD hit counter, the way 1999 counted visitors. */
export function StarCount({ total }: { total: number }) {
  const digits = String(total).padStart(DIGITS, '0').split('');
  return (
    <p className="flex items-center gap-2" aria-live="polite">
      <span aria-hidden="true" className="flex gap-0.5">
        {digits.map((d, i) => (
          <span
            // Keyed by its digit as well as its place, so only a digit that changed replays the tick.
            key={`${String(i)}-${d}`}
            className="frame inline-block animate-tick bg-lcd px-1 font-term text-2xl leading-none text-star-green"
          >
            {d}
          </span>
        ))}
      </span>
      <span className="sr-only" data-testid="star-count">
        {total.toLocaleString('en-US')} stars
      </span>
      <span aria-hidden="true" className="font-pixel text-[10px] text-haze">
        stars in the sky
      </span>
    </p>
  );
}
