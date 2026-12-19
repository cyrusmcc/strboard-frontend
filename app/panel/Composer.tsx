import { useState } from 'react';
import { STAR_MAX_LENGTH, STAR_MIN_LENGTH } from '~/stars/rules';
import { sendStar } from './api';
import { COMPOSE_PLACEHOLDER, SENT } from './content';
import { useProof } from './useProof';

export function Composer({ replyToId, onSent }: { replyToId: number | null; onSent: (message: string) => void }) {
  const proof = useProof();
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const length = text.trim().length;
  const tooShort = length < STAR_MIN_LENGTH;

  const send = async () => {
    if (tooShort) {
      setError(`A star needs at least ${String(STAR_MIN_LENGTH)} characters.`);
      return;
    }
    setSending(true);
    setError(null);
    const solved = await proof.take();
    const result = solved ? await sendStar(text, replyToId, solved) : { ok: false as const, error: 'Your star got lost on the way. Try sending it again.' };
    setSending(false);
    if (result.ok) {
      setText('');
      onSent(SENT);
    } else {
      setError(result.error);
    }
  };

  return (
    <form
      className="flex w-full animate-rise flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        void send();
      }}
    >
      <label htmlFor={`composer-${String(replyToId ?? 'new')}`} className="sr-only">
        {replyToId === null ? 'Your star' : `Your reply to Star #${String(replyToId)}`}
      </label>
      <textarea
        id={`composer-${String(replyToId ?? 'new')}`}
        value={text}
        maxLength={STAR_MAX_LENGTH}
        rows={6}
        autoFocus
        placeholder={replyToId === null ? COMPOSE_PLACEHOLDER : 'Send a star back their way...'}
        onChange={(e) => {
          setText(e.target.value);
        }}
        className="w-full rounded-bubble border border-ink bg-void p-3 text-mist placeholder:text-dust focus:border-star-teal focus:outline-none"
      />
      <div className="flex items-center justify-between gap-3">
        <span className={`font-techna text-xs ${tooShort && length > 0 ? 'text-star-gold' : 'text-dust'}`}>
          {length}/{STAR_MAX_LENGTH}
        </span>
        <button
          type="submit"
          disabled={sending}
          className="rounded-card bg-snow px-4 py-1.5 font-techna text-sm text-void transition-colors hover:bg-star-teal disabled:opacity-60"
        >
          {sending ? 'Launching...' : 'Send'}
        </button>
      </div>
      {error && (
        <p role="alert" className="font-techna text-sm text-star-gold">
          {error}
        </p>
      )}
    </form>
  );
}
