import { useState } from 'react';
import { tintCss } from '~/theme/palette';
import { Composer } from './Composer';
import { ReplyIcon, ShareIcon, TintedStar } from './icons';
import type { View } from './view';

type ReadingView = Extract<View, { kind: 'reading' }>;

export function Reading({
  view,
  onOpenStar,
  onToggleReply,
  onSent,
}: {
  view: ReadingView;
  onOpenStar: (id: number) => void;
  onToggleReply: () => void;
  onSent: (message: string) => void;
}) {
  const { star, look, detail } = view;
  const [expanded, setExpanded] = useState(false);
  const [shared, setShared] = useState(false);
  const parentTint = (look.tint + 3) % 7;

  const share = async () => {
    const url = `${window.location.origin}/star/${String(star.id)}`;
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ title: `Star #${String(star.id)}`, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url);
    setShared(true);
  };

  return (
    <div className="flex w-full max-w-md animate-rise flex-col gap-3" data-testid="reading">
      {star.replyTo && (
        <div className="flex flex-col gap-1">
          <button type="button" className="self-start font-techna text-sm text-haze hover:text-snow" onClick={() => {
              if (star.replyTo) onOpenStar(star.replyTo.id);
            }}>
            In reply to Star #{star.replyTo.id}
          </button>
          <button
            type="button"
            aria-expanded={expanded}
            onClick={() => {
              setExpanded(!expanded);
            }}
            className={`rounded-bubble p-2 text-left text-sm text-ink ${expanded ? 'cursor-zoom-out' : 'line-clamp-4 cursor-zoom-in'}`}
            style={{ backgroundColor: tintCss(parentTint) }}
          >
            {star.replyTo.content}
          </button>
        </div>
      )}

      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="animate-breathe">
            <TintedStar shape={look.shape} tint={look.tint} />
          </span>
          <h2 className="pt-1 font-techna text-2xl text-snow">Star #{star.id}</h2>
          {star.fromCreator && <span className="rounded-bubble border border-dust px-1.5 pt-0.5 font-techna text-xs text-haze">from the creator</span>}
        </div>
        <div className="flex items-center gap-3 text-star-cream">
          <button type="button" onClick={() => void share()} aria-label="Share this star" className="hover:text-star-teal">
            <ShareIcon />
          </button>
          <button type="button" onClick={onToggleReply} aria-pressed={view.replying} aria-label="Reply to this star" className="hover:text-star-teal">
            <ReplyIcon />
          </button>
        </div>
      </header>

      <p className="whitespace-pre-line break-words leading-relaxed text-mist" data-testid="star-text">
        {star.content}
      </p>
      {shared && <p className="font-techna text-xs text-star-teal">Link copied. Send it to someone who needs it.</p>}

      {detail && detail.replies.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="font-techna text-xs text-haze">
            {detail.replies.length === 1 ? '1 star answered this one' : `${String(detail.replies.length)} stars answered this one`}
          </p>
          <ul className="flex flex-wrap gap-2">
            {detail.replies.map((reply) => (
              <li key={reply.id}>
                <button
                  type="button"
                  onClick={() => {
                    onOpenStar(reply.id);
                  }}
                  className="rounded-bubble border border-ink px-2 py-1 font-techna text-xs text-mist hover:border-star-teal"
                >
                  Star #{reply.id}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {view.replying && <Composer replyToId={star.id} onSent={onSent} />}
    </div>
  );
}
