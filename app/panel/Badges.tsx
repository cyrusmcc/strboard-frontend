const BADGE = 'flex h-[31px] w-[88px] shrink-0 items-center justify-center border text-center font-pixel text-[9px] leading-tight';

/** 88 by 31 buttons, the web's oldest way of saying what a site stands for. */
export function Badges({ infoOpen, onInfo }: { infoOpen: boolean; onInfo: () => void }) {
  return (
    <div className="flex gap-1.5">
      <span className={`${BADGE} hidden border-snow bg-star-green text-void lg:flex`}>
        humans
        <br />
        only
      </span>
      <span className={`${BADGE} hidden border-star-pink bg-void text-star-pink lg:flex`}>
        no
        <br />
        cookies
      </span>
      <button type="button" onClick={onInfo} className={`${BADGE} border-snow bg-star-blue text-void hover:bg-star-teal`}>
        {infoOpen ? 'Back' : 'More Info'}
      </button>
    </div>
  );
}
