import type { Live } from '~/live/useLive';

function lines({ total, watching, arrivals }: Live): string[] {
  const out = [`${total.toLocaleString('en-US')} stars written by people since 2022`];
  if (arrivals === 1) out.unshift('someone, somewhere, just sent a star');
  if (arrivals > 1) out.unshift(`${String(arrivals)} new stars have drifted in since you got here`);
  if (watching !== null && watching > 1) out.push(`${String(watching)} travelers are stargazing right now`);
  if (watching === 1) out.push("you're the only one stargazing right now, the sky is yours");
  return out;
}

/** The scrolling news line: what the live feed knows, said as a 90s marquee. */
export function Ticker({ live }: { live: Live }) {
  const text = lines(live).join('  .  ');
  return (
    <div className="frame min-w-0 flex-1 overflow-hidden whitespace-nowrap px-2 py-1 font-term text-lg text-star-gold" data-testid="ticker">
      <p className="sr-only">{text}</p>
      <div aria-hidden="true" className="inline-flex animate-ticker">
        <span className="pr-16">{text}</span>
        <span className="pr-16">{text}</span>
      </div>
    </div>
  );
}
