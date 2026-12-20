import { useState } from 'react';
import { tintCss } from '~/theme/palette';
import { Composer } from './Composer';
import { TintedStar } from './icons';
import { ReportForm } from './ReportForm';
import type { View } from './view';

type ReadingView = Extract<View, { kind: 'reading' }>;

const REPLY_PREVIEW = 32;
// Pinned to UTC so the server render and the browser agree on the day.
const SIGNED = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

function preview(text: string): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > REPLY_PREVIEW ? `${flat.slice(0, REPLY_PREVIEW - 1).trimEnd()}...` : flat;
}

export function Reading({
  view,
  onOpenStar,
  onToggleReply,
  onToggleReport,
  onReported,
  onSent,
}: {
  view: ReadingView;
  onOpenStar: (id: number) => void;
  onToggleReply: () => void;
  onToggleReport: () => void;
  onReported: () => void;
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
    <div className="flex flex-1 animate-rise flex-col gap-3" data-testid="reading">
      {star.replyTo && (
        <div className="flex flex-col gap-1">
          <button type="button" className="self-start font-pixel text-[10px] text-haze hover:text-snow" onClick={() => {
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
            className={`p-2 text-left text-sm text-void ${expanded ? 'cursor-zoom-out' : 'line-clamp-4 cursor-zoom-in'}`}
            style={{ backgroundColor: tintCss(parentTint) }}
          >
            {star.replyTo.content}
          </button>
        </div>
      )}

      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="animate-breathe">
          <TintedStar shape={look.shape} tint={look.tint} />
        </span>
        <h2 className="font-term text-4xl leading-none text-snow">Star #{star.id}</h2>
        {star.fromCreator && <span className="bg-star-teal px-1.5 py-0.5 font-pixel text-[10px] text-void">from the creator</span>}
      </header>
      <p className="font-term text-lg leading-none text-haze">
        signed: {star.fromCreator ? 'the creator' : 'a traveler'} . {SIGNED.format(new Date(star.createdAt)).toLowerCase()}
      </p>

      <p className="whitespace-pre-line break-words text-lg leading-relaxed text-snow md:text-xl" data-testid="star-text">
        {star.content}
      </p>

      {detail && detail.replies.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-dashed border-rule pt-3">
          <p className="font-pixel text-[10px] text-star-teal">
            {detail.replyCount === 1 ? '1 star answered this one' : `${String(detail.replyCount)} stars answered this one`}
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {detail.replies.map((reply) => (
              <li key={reply.id}>
                <button
                  type="button"
                  title={`Star #${String(reply.id)}`}
                  onClick={() => {
                    onOpenStar(reply.id);
                  }}
                  className="border border-rule px-2 py-0.5 text-left font-term text-lg text-mist hover:border-star-teal hover:text-snow"
                >
                  {preview(reply.content)}
                </button>
              </li>
            ))}
            {detail.replyCount > detail.replies.length && (
              <li className="px-2 py-0.5 font-term text-lg text-haze">+{detail.replyCount - detail.replies.length} more in the sky</li>
            )}
          </ul>
        </div>
      )}

      <div className="mt-auto flex flex-col gap-3 pt-2">
        {shared && <p className="font-term text-lg text-star-teal">Link copied. Send it to someone who needs it.</p>}
        <div className="flex items-center gap-2">
          <button type="button" onClick={onToggleReply} aria-pressed={view.replying} aria-label="Reply to this star" className="bevel px-3 py-1.5 text-xs">
            Reply
          </button>
          <button type="button" onClick={() => void share()} className="bevel px-3 py-1.5 text-xs">
            Share link
          </button>
          {!view.reported && (
            <button type="button" onClick={onToggleReport} aria-pressed={view.reporting} className="ml-auto font-pixel text-[10px] text-haze hover:text-star-red">
              Report
            </button>
          )}
        </div>
        {view.replying && <Composer replyToId={star.id} onSent={onSent} />}
        {view.reporting && <ReportForm starId={star.id} onReported={onReported} />}
      </div>
    </div>
  );
}
